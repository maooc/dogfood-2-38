import { useState, useEffect } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getArticles, getArticle, createArticle, updateArticle, deleteArticle, getCategories, getTags } from '../../api'

const ArticleManager = ({ isNew = false, isEdit = false }) => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    summary: '',
    category_id: '',
    tag_ids: [],
    is_published: false
  })

  useEffect(() => {
    if (isNew || isEdit) {
      fetchCategoriesAndTags()
      if (isEdit && id) {
        fetchArticleDetail(id)
      }
    } else {
      fetchArticles()
    }
  }, [isNew, isEdit, id])

  const fetchArticles = async () => {
    setLoading(true)
    try {
      const response = await getArticles({ limit: 100, is_published: false })
      setArticles(response.data.items)
    } catch (error) {
      console.error('获取文章失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategoriesAndTags = async () => {
    try {
      const [categoriesRes, tagsRes] = await Promise.all([
        getCategories(),
        getTags()
      ])
      setCategories(categoriesRes.data)
      setTags(tagsRes.data)
    } catch (error) {
      console.error('获取分类和标签失败:', error)
    }
  }

  const fetchArticleDetail = async (articleId) => {
    try {
      const response = await getArticle(articleId)
      const article = response.data
      setFormData({
        title: article.title,
        content: article.content,
        summary: article.summary || '',
        category_id: article.category?.id || '',
        tag_ids: article.tags?.map(tag => tag.id) || [],
        is_published: article.is_published
      })
    } catch (error) {
      console.error('获取文章详情失败:', error)
    }
  }

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleTagChange = (tagId) => {
    setFormData(prev => {
      const tagIds = prev.tag_ids.includes(tagId)
        ? prev.tag_ids.filter(id => id !== tagId)
        : [...prev.tag_ids, tagId]
      return { ...prev, tag_ids: tagIds }
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      const data = {
        ...formData,
        category_id: formData.category_id ? parseInt(formData.category_id) : null
      }

      if (isEdit && id) {
        await updateArticle(id, data)
        alert('文章更新成功！')
      } else {
        await createArticle(data)
        alert('文章创建成功！')
      }
      navigate('/admin/articles')
    } catch (error) {
      console.error('保存文章失败:', error)
      alert('保存失败，请重试')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (articleId) => {
    if (!window.confirm('确定要删除这篇文章吗？')) return

    try {
      await deleteArticle(articleId)
      fetchArticles()
      alert('文章删除成功！')
    } catch (error) {
      console.error('删除文章失败:', error)
      alert('删除失败，请重试')
    }
  }

  if (isNew || isEdit) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          {isEdit ? '编辑文章' : '创建新文章'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              文章标题 *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleFormChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="请输入文章标题"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              文章摘要
            </label>
            <textarea
              name="summary"
              value={formData.summary}
              onChange={handleFormChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="请输入文章摘要（可选）"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              文章内容 *
            </label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleFormChange}
              required
              rows={15}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              placeholder="请输入文章内容"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              文章分类
            </label>
            <select
              name="category_id"
              value={formData.category_id}
              onChange={handleFormChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">选择分类</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              文章标签
            </label>
            <div className="flex flex-wrap gap-3">
              {tags.map(tag => (
                <label
                  key={tag.id}
                  className="flex items-center gap-2 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={formData.tag_ids.includes(tag.id)}
                    onChange={() => handleTagChange(tag.id)}
                    className="rounded text-blue-600 focus:ring-blue-500"
                  />
                  <span className="px-3 py-1 bg-gray-100 rounded-full text-sm">
                    {tag.name}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              name="is_published"
              id="is_published"
              checked={formData.is_published}
              onChange={handleFormChange}
              className="rounded text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="is_published" className="text-sm text-gray-700">
              立即发布
            </label>
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              disabled={formLoading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              {formLoading ? '保存中...' : '保存文章'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/admin/articles')}
              className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              取消
            </button>
          </div>
        </form>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-gray-900">文章管理</h2>
        <Link
          to="/admin/articles/new"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          新建文章
        </Link>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="text-lg text-gray-500">加载中...</div>
        </div>
      ) : articles.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-lg text-gray-500 mb-4">暂无文章</div>
          <Link
            to="/admin/articles/new"
            className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            创建第一篇文章
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">标题</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">分类</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">状态</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">阅读量</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">创建时间</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-500">操作</th>
              </tr>
            </thead>
            <tbody>
              {articles.map(article => (
                <tr key={article.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="max-w-xs truncate font-medium text-gray-900">
                      {article.title}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {article.category?.name || '-'}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      article.is_published
                        ? 'bg-green-100 text-green-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {article.is_published ? '已发布' : '草稿'}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {article.views}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {new Date(article.created_at).toLocaleDateString('zh-CN')}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex gap-2">
                      <Link
                        to={`/admin/articles/edit/${article.id}`}
                        className="px-3 py-1 text-sm text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition-colors"
                      >
                        编辑
                      </Link>
                      <button
                        onClick={() => handleDelete(article.id)}
                        className="px-3 py-1 text-sm text-red-600 border border-red-600 rounded hover:bg-red-50 transition-colors"
                      >
                        删除
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

export default ArticleManager

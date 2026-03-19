import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getCategories, getArticles } from '../api'

const Categories = () => {
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [articleLoading, setArticleLoading] = useState(false)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    setLoading(true)
    try {
      const response = await getCategories()
      setCategories(response.data)
      if (response.data.length > 0) {
        setSelectedCategory(response.data[0])
        fetchArticlesByCategory(response.data[0].id)
      }
    } catch (error) {
      console.error('获取分类失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchArticlesByCategory = async (categoryId) => {
    setArticleLoading(true)
    try {
      const response = await getArticles({ category_id: categoryId, limit: 20 })
      setArticles(response.data.items)
    } catch (error) {
      console.error('获取文章失败:', error)
    } finally {
      setArticleLoading(false)
    }
  }

  const handleCategoryClick = (category) => {
    setSelectedCategory(category)
    fetchArticlesByCategory(category.id)
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-xl text-gray-500">加载中...</div>
      </div>
    )
  }

  return (
    <div className="flex gap-8">
      <aside className="w-64 flex-shrink-0">
        <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
          <h2 className="text-xl font-bold text-gray-900 mb-4">文章分类</h2>
          <nav className="space-y-2">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryClick(category)}
                className={`w-full text-left px-4 py-3 rounded-lg transition-colors ${
                  selectedCategory?.id === category.id
                    ? 'bg-blue-500 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                <span className="font-medium">{category.name}</span>
                {category.description && (
                  <p className="text-sm opacity-75 mt-1">{category.description}</p>
                )}
              </button>
            ))}
          </nav>
        </div>
      </aside>

      <main className="flex-1">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">
            {selectedCategory?.name || '选择分类查看文章'}
          </h2>
          
          {articleLoading ? (
            <div className="text-center py-12">
              <div className="text-lg text-gray-500">加载文章中...</div>
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-lg text-gray-500">该分类下暂无文章</div>
            </div>
          ) : (
            <div className="space-y-6">
              {articles.map((article) => (
                <article
                  key={article.id}
                  className="border-b border-gray-200 pb-6 last:border-0"
                >
                  <Link to={`/article/${article.id}`}>
                    <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 transition-colors mb-2">
                      {article.title}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-2">
                    <span>作者: {article.author?.username || '匿名'}</span>
                    <span>发布时间: {new Date(article.created_at).toLocaleDateString('zh-CN')}</span>
                    <span>阅读: {article.views}</span>
                  </div>
                  <p className="text-gray-600 line-clamp-2">
                    {article.summary || article.content.substring(0, 150)}...
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Categories

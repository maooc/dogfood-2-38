import { useState, useEffect } from 'react'
import { getTags, createTag, deleteTag } from '../../api'

const TagManager = () => {
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [formLoading, setFormLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: '',
    slug: ''
  })

  useEffect(() => {
    fetchTags()
  }, [])

  const fetchTags = async () => {
    setLoading(true)
    try {
      const response = await getTags()
      setTags(response.data)
    } catch (error) {
      console.error('获取标签失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setFormLoading(true)

    try {
      await createTag(formData)
      alert('标签创建成功！')
      setFormData({ name: '', slug: '' })
      fetchTags()
    } catch (error) {
      console.error('创建标签失败:', error)
      alert('创建失败，请重试')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (tagId) => {
    if (!window.confirm('确定要删除这个标签吗？')) return

    try {
      await deleteTag(tagId)
      fetchTags()
      alert('标签删除成功！')
    } catch (error) {
      console.error('删除标签失败:', error)
      alert('删除失败，请重试')
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">创建新标签</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标签名称 *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入标签名称"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                标签别名 *
              </label>
              <input
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入标签别名（URL友好）"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={formLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {formLoading ? '创建中...' : '创建标签'}
          </button>
        </form>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">标签列表</h2>
        {loading ? (
          <div className="text-center py-8">
            <div className="text-lg text-gray-500">加载中...</div>
          </div>
        ) : tags.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-lg text-gray-500">暂无标签</div>
          </div>
        ) : (
          <div className="flex flex-wrap gap-3">
            {tags.map(tag => (
              <div
                key={tag.id}
                className="group flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors"
              >
                <span className="text-gray-700">#{tag.name}</span>
                <button
                  onClick={() => handleDelete(tag.id)}
                  className="opacity-0 group-hover:opacity-100 text-red-500 hover:text-red-700 transition-opacity"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default TagManager

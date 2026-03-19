import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getArticles, getCategories } from '../api'

const Home = () => {
  const [articles, setArticles] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [keyword, setKeyword] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0
  })

  useEffect(() => {
    fetchData()
    fetchCategories()
  }, [])

  const fetchData = async (page = 1, searchKeyword = '', categoryId = '') => {
    setLoading(true)
    try {
      const params = {
        skip: (page - 1) * 10,
        limit: 10
      }
      if (searchKeyword) {
        params.keyword = searchKeyword
      }
      if (categoryId) {
        params.category_id = categoryId
      }
      const response = await getArticles(params)
      setArticles(response.data.items)
      setPagination({
        page: response.data.page,
        pages: response.data.pages,
        total: response.data.total
      })
    } catch (error) {
      console.error('获取文章失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await getCategories()
      setCategories(response.data)
    } catch (error) {
      console.error('获取分类失败:', error)
    }
  }

  const handleSearch = (e) => {
    e.preventDefault()
    fetchData(1, keyword, selectedCategory)
  }

  const handleCategoryChange = (categoryId) => {
    setSelectedCategory(categoryId)
    fetchData(1, keyword, categoryId)
  }

  const handlePageChange = (newPage) => {
    fetchData(newPage, keyword, selectedCategory)
  }

  return (
    <div className="space-y-8">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-6">最新文章</h1>
        
        <div className="mb-6 space-y-4">
          <form onSubmit={handleSearch} className="flex gap-4">
            <input
              type="text"
              placeholder="搜索文章..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              搜索
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleCategoryChange('')}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                !selectedCategory
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              全部
            </button>
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => handleCategoryChange(category.id.toString())}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  selectedCategory === category.id.toString()
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-500">加载中...</div>
          </div>
        ) : articles.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-xl text-gray-500">暂无文章</div>
          </div>
        ) : (
          <div className="space-y-6">
            {articles.map((article) => (
              <article
                key={article.id}
                className="border-b border-gray-200 pb-6 last:border-0"
              >
                <Link to={`/article/${article.id}`}>
                  <h2 className="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors mb-2">
                    {article.title}
                  </h2>
                </Link>
                <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                  <span>作者: {article.author?.username || '匿名'}</span>
                  <span>发布时间: {new Date(article.created_at).toLocaleDateString('zh-CN')}</span>
                  <span>阅读: {article.views}</span>
                  {article.category && (
                    <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                      {article.category.name}
                    </span>
                  )}
                </div>
                <p className="text-gray-600 line-clamp-2">
                  {article.summary || article.content.substring(0, 200)}...
                </p>
                <div className="mt-3 flex gap-2">
                  {article.tags?.map((tag) => (
                    <span
                      key={tag.id}
                      className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs"
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        )}

        {pagination.pages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page === 1}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              上一页
            </button>
            <span className="px-4 py-2 text-gray-600">
              第 {pagination.page} 页 / 共 {pagination.pages} 页
            </span>
            <button
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page === pagination.pages}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              下一页
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default Home

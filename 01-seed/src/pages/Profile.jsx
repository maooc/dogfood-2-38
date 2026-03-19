import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getArticles } from '../api'

const Profile = () => {
  const { user } = useAuth()
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('info')

  useEffect(() => {
    if (activeTab === 'articles') {
      fetchUserArticles()
    }
  }, [activeTab])

  const fetchUserArticles = async () => {
    setLoading(true)
    try {
      const response = await getArticles({ limit: 100 })
      const userArticles = response.data.items.filter(
        article => article.author?.id === user?.id
      )
      setArticles(userArticles)
    } catch (error) {
      console.error('获取文章失败:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-8 py-12">
          <div className="flex items-center gap-6">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-4xl font-bold text-blue-600">
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="text-white">
              <h1 className="text-3xl font-bold">{user?.username}</h1>
              <p className="text-blue-100 mt-1">{user?.email}</p>
              {user?.is_admin && (
                <span className="inline-block mt-2 px-3 py-1 bg-yellow-400 text-yellow-900 rounded-full text-sm font-medium">
                  管理员
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="border-b border-gray-200">
          <nav className="flex gap-8 px-8">
            <button
              onClick={() => setActiveTab('info')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'info'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              个人信息
            </button>
            <button
              onClick={() => setActiveTab('articles')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'articles'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              我的文章
            </button>
          </nav>
        </div>

        <div className="p-8">
          {activeTab === 'info' && (
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  用户名
                </label>
                <p className="text-lg text-gray-900">{user?.username}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  邮箱
                </label>
                <p className="text-lg text-gray-900">{user?.email}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  个人简介
                </label>
                <p className="text-lg text-gray-900">
                  {user?.bio || '暂无简介，快去设置吧！'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">
                  注册时间
                </label>
                <p className="text-lg text-gray-900">
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString('zh-CN') : '-'}
                </p>
              </div>
            </div>
          )}

          {activeTab === 'articles' && (
            <div>
              {loading ? (
                <div className="text-center py-12">
                  <div className="text-lg text-gray-500">加载中...</div>
                </div>
              ) : articles.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-lg text-gray-500 mb-4">暂无发布的文章</div>
                  <button
                    onClick={() => window.location.href = '/admin/articles/new'}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    写第一篇文章
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  {articles.map((article) => (
                    <div
                      key={article.id}
                      className="flex items-start justify-between py-4 border-b border-gray-100 last:border-0"
                    >
                      <div>
                        <h3 className="text-lg font-medium text-gray-900">
                          {article.title}
                        </h3>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span>
                            {new Date(article.created_at).toLocaleDateString('zh-CN')}
                          </span>
                          <span>阅读: {article.views}</span>
                          <span className={`px-2 py-1 rounded text-xs ${
                            article.is_published
                              ? 'bg-green-100 text-green-700'
                              : 'bg-yellow-100 text-yellow-700'
                          }`}>
                            {article.is_published ? '已发布' : '草稿'}
                          </span>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button className="px-3 py-1 text-sm text-blue-600 border border-blue-600 rounded hover:bg-blue-50 transition-colors">
                          编辑
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Profile

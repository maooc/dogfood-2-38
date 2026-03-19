import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getArticle, createComment, getCommentsByArticle, deleteComment } from '../api'

const ArticleDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user, isAuthenticated } = useAuth()
  const [article, setArticle] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [commentContent, setCommentContent] = useState('')
  const [submittingComment, setSubmittingComment] = useState(false)

  useEffect(() => {
    fetchArticle()
    fetchComments()
  }, [id])

  const fetchArticle = async () => {
    try {
      const response = await getArticle(id)
      setArticle(response.data)
    } catch (error) {
      console.error('获取文章失败:', error)
      navigate('/')
    } finally {
      setLoading(false)
    }
  }

  const fetchComments = async () => {
    try {
      const response = await getCommentsByArticle(id)
      setComments(response.data)
    } catch (error) {
      console.error('获取评论失败:', error)
    }
  }

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!commentContent.trim()) return

    setSubmittingComment(true)
    try {
      await createComment(id, { content: commentContent })
      setCommentContent('')
      fetchComments()
    } catch (error) {
      console.error('发表评论失败:', error)
    } finally {
      setSubmittingComment(false)
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm('确定要删除这条评论吗？')) return

    try {
      await deleteComment(commentId)
      fetchComments()
    } catch (error) {
      console.error('删除评论失败:', error)
    }
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="text-xl text-gray-500">加载中...</div>
      </div>
    )
  }

  if (!article) {
    return (
      <div className="text-center py-12">
        <div className="text-xl text-gray-500">文章不存在</div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto">
      <article className="bg-white rounded-lg shadow-md p-8">
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">{article.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
            <span>作者: {article.author?.username || '匿名'}</span>
            <span>发布时间: {new Date(article.created_at).toLocaleDateString('zh-CN')}</span>
            <span>阅读量: {article.views}</span>
            {article.category && (
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded">
                {article.category.name}
              </span>
            )}
          </div>
          <div className="flex gap-2 mt-4">
            {article.tags?.map((tag) => (
              <span
                key={tag.id}
                className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-sm"
              >
                #{tag.name}
              </span>
            ))}
          </div>
        </header>

        <div className="prose max-w-none text-gray-700 leading-relaxed">
          {article.content.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-4">{paragraph}</p>
          ))}
        </div>
      </article>

      <section className="bg-white rounded-lg shadow-md p-8 mt-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          评论 ({comments.length})
        </h2>

        {isAuthenticated() ? (
          <form onSubmit={handleSubmitComment} className="mb-8">
            <textarea
              value={commentContent}
              onChange={(e) => setCommentContent(e.target.value)}
              placeholder="写下你的评论..."
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={submittingComment || !commentContent.trim()}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                {submittingComment ? '发表中...' : '发表评论'}
              </button>
            </div>
          </form>
        ) : (
          <div className="mb-8 p-4 bg-gray-50 rounded-lg text-center">
            <span className="text-gray-600">
              请先
              <button
                onClick={() => navigate('/login')}
                className="text-blue-600 hover:underline mx-1"
              >
                登录
              </button>
              后发表评论
            </span>
          </div>
        )}

        <div className="space-y-6">
          {comments.length === 0 ? (
            <p className="text-center text-gray-500 py-8">暂无评论</p>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="border-b border-gray-100 pb-6 last:border-0">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-semibold">
                      {comment.user?.username?.charAt(0).toUpperCase() || 'U'}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">
                        {comment.user?.username || '匿名用户'}
                      </p>
                      <p className="text-sm text-gray-500">
                        {new Date(comment.created_at).toLocaleString('zh-CN')}
                      </p>
                    </div>
                  </div>
                  {(user?.id === comment.user?.id || user?.is_admin) && (
                    <button
                      onClick={() => handleDeleteComment(comment.id)}
                      className="text-red-500 text-sm hover:underline"
                    >
                      删除
                    </button>
                  )}
                </div>
                <p className="mt-3 text-gray-700 pl-13">
                  {comment.content}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  )
}

export default ArticleDetail

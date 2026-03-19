import { useState, useEffect } from 'react'
import { getAllComments, deleteComment } from '../../api'

const CommentManager = () => {
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchComments()
  }, [])

  const fetchComments = async () => {
    setLoading(true)
    try {
      const response = await getAllComments()
      setComments(response.data)
    } catch (error) {
      console.error('获取评论失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (commentId) => {
    if (!window.confirm('确定要删除这条评论吗？')) return

    try {
      await deleteComment(commentId)
      fetchComments()
      alert('评论删除成功！')
    } catch (error) {
      console.error('删除评论失败:', error)
      alert('删除失败，请重试')
    }
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">评论管理</h2>

      {loading ? (
        <div className="text-center py-12">
          <div className="text-lg text-gray-500">加载中...</div>
        </div>
      ) : comments.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-lg text-gray-500">暂无评论</div>
        </div>
      ) : (
        <div className="space-y-6">
          {comments.map(comment => (
            <div
              key={comment.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors"
            >
              <div className="flex items-start justify-between mb-3">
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
                <button
                  onClick={() => handleDelete(comment.id)}
                  className="px-3 py-1 text-sm text-red-600 border border-red-600 rounded hover:bg-red-50 transition-colors"
                >
                  删除
                </button>
              </div>
              <p className="text-gray-700">{comment.content}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default CommentManager

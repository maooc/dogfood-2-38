import api from './index'

export const getCommentsByArticle = (articleId) => {
  return api.get(`/comments/article/${articleId}/`)
}

export const createComment = (articleId, data) => {
  return api.post(`/comments/?article_id=${articleId}`, data)
}

export const deleteComment = (id) => {
  return api.delete(`/comments/${id}/`)
}

export const getAllComments = () => {
  return api.get('/comments/')
}

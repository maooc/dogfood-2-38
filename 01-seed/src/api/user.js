import api from './index'

export const register = (userData) => {
  return api.post('/users/register', userData)
}

export const login = (credentials) => {
  const formData = new FormData()
  formData.append('username', credentials.username)
  formData.append('password', credentials.password)
  return api.post('/users/login', formData)
}

export const getCurrentUser = () => {
  return api.get('/users/me')
}

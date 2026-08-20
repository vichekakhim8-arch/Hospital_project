import api from './api'

export const login = async (credentials) => {
  const response = await api.post('/login', credentials)
  return response
}

export const register = async (payload) => {
  const response = await api.post('/register', payload)
  return response
}

export const logout = async () => {
  const response = await api.post('/logout')
  return response
}

export const getProfile = async () => {
  return api.get('/user')
}

export const updateProfile = async (payload) => {
  return api.put('/user', payload)
}

export const forgotPassword = async (payload) => {
  return api.post('/password/email', payload)
}

export const resetPassword = async (payload) => {
  return api.post('/password/reset', payload)
}

export default {
  login,
  register,
  logout,
  getProfile,
  forgotPassword,
  resetPassword,
}

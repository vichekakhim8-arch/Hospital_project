import api from './api'

export const login = async (credentials) => {
  const response = await api.post('/login', credentials)
  return response.data
}

export const register = async (payload) => {
  const response = await api.post('/register', payload)
  return response.data
}

export const logout = async () => {
  try {
    await api.post('/logout')
  } finally {
    localStorage.removeItem('smart_hospital_token')
    localStorage.removeItem('smart_hospital_user')
  }
}

export const getProfile = async () => {
  const response = await api.get('/user')
  return response.data
}

export const forgotPassword = async (email) => {
  const response = await api.post('/forgot-password', { email })
  return response.data
}

export const resetPassword = async (payload) => {
  const response = await api.post('/reset-password', payload)
  return response.data
}

export default { login, register, logout, getProfile, forgotPassword, resetPassword }
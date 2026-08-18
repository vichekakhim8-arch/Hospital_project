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
  try {
    await api.post('/logout')
  } finally {
    localStorage.removeItem('smart_hospital_token')
    localStorage.removeItem('smart_hospital_user')
  }
}

export const getProfile = async () => {
  return api.get('/user')
}

export default {
  login,
  register,
  logout,
  getProfile,
}

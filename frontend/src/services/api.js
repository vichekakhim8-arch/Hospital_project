import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 20000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
})

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('smart_hospital_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error?.response?.status
    const data = error?.response?.data || {}

    if (status === 401) {
      localStorage.removeItem('smart_hospital_token')
      localStorage.removeItem('smart_hospital_user')
    }

    const apiError = new Error(data.message || error.message || 'Request failed')
    apiError.status = status
    apiError.errors = data.errors || null

    return Promise.reject(apiError)
  }
)

export default api
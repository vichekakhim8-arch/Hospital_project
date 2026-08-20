import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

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

/**
 * Normalizes API failures into a single ApiError shape:
 *   { message, status, errors: { field: [messages] } }
 * `errors` carries Laravel 422 validation failures so forms can map them.
 */
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const response = error?.response
    const status = response?.status || 0
    const payload = response?.data || {}
    const message =
      typeof payload?.message === 'string'
        ? payload.message
        : error?.message || 'Request failed'

    const apiError = new Error(message)
    apiError.name = 'ApiError'
    apiError.status = status
    apiError.errors = payload?.errors && typeof payload.errors === 'object' ? payload.errors : null

    return Promise.reject(apiError)
  }
)

export default api
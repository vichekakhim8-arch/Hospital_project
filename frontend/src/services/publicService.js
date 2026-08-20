import api from './api'

/* Public-facing endpoints (no auth required on the backend). */
export const getHomeContent = async () => api.get('/public/home')

export const getPublicDepartments = async (params = {}) => api.get('/public/departments', { params })

export const getPublicDoctors = async (params = {}) => api.get('/public/doctors', { params })

export const getPublicDoctorSchedule = async (id, params = {}) =>
  api.get(`/public/doctors/${id}/schedule`, { params })

export const getPublicServices = async (params = {}) => api.get('/public/services', { params })

export const getPublicProducts = async (params = {}) => api.get('/public/products', { params })

export const getPublicLabServices = async (params = {}) => api.get('/public/lab-services', { params })

export default {
  getHomeContent,
  getPublicDepartments,
  getPublicDoctors,
  getPublicDoctorSchedule,
  getPublicServices,
  getPublicProducts,
  getPublicLabServices,
}
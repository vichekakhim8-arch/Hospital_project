import api from './api'

export const getHome = async () => {
  const response = await api.get('/public/home')
  return response.data
}

export const getDepartments = async () => {
  const response = await api.get('/public/departments')
  return response.data
}

export const getDepartment = async (id) => {
  const response = await api.get(`/public/departments/${id}`)
  return response.data
}

export const getDoctors = async (params = {}) => {
  const response = await api.get('/public/doctors', { params })
  return response.data
}

export const getDoctor = async (id) => {
  const response = await api.get(`/public/doctors/${id}`)
  return response.data
}

export const getQueueDisplay = async () => {
  const response = await api.get('/public/queue-display')
  return response.data
}

export const publicService = {
  getHome,
  getDepartments,
  getDepartment,
  getDoctors,
  getDoctor,
  getQueueDisplay,
}

export default publicService
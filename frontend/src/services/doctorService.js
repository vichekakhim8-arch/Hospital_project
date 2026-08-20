import api from './api'

const BASE = '/admin'

export const getDoctors = async (params = {}) => {
  const response = await api.get(`${BASE}/doctors`, { params })
  return response.data
}

export const getDoctor = async (id) => {
  const response = await api.get(`${BASE}/doctors/${id}`)
  return response.data
}

export const createDoctor = async (payload) => {
  const response = await api.post(`${BASE}/doctors`, payload)
  return response.data
}

export const updateDoctor = async (id, payload) => {
  const response = await api.put(`${BASE}/doctors/${id}`, payload)
  return response.data
}

export const deleteDoctor = async (id) => {
  const response = await api.delete(`${BASE}/doctors/${id}`)
  return response.data
}

export const getPatients = async (params = {}) => {
  const response = await api.get('/doctor/patients', { params })
  return response.data
}

export const getDashboard = async () => {
  const response = await api.get('/doctor/dashboard')
  return response.data
}

export const getSchedules = async () => {
  const response = await api.get('/doctor/schedules')
  return response.data
}

export const createSchedule = async (payload) => {
  const response = await api.post('/doctor/schedules', payload)
  return response.data
}

export const updateSchedule = async (id, payload) => {
  const response = await api.put(`/doctor/schedules/${id}`, payload)
  return response.data
}

export const deleteSchedule = async (id) => {
  const response = await api.delete(`/doctor/schedules/${id}`)
  return response.data
}

export const doctorService = {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getPatients,
  getDashboard,
  getSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
}

export default doctorService
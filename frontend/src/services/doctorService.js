import api from './api'

export const getDoctors = async (params = {}) => {
  return api.get('/doctors', { params })
}

export const getDoctor = async (id) => {
  return api.get(`/doctors/${id}`)
}

export const createDoctor = async (payload) => {
  return api.post('/doctors', payload)
}

export const updateDoctor = async (id, payload) => {
  return api.put(`/doctors/${id}`, payload)
}

export const deleteDoctor = async (id) => {
  return api.delete(`/doctors/${id}`)
}

export const getDoctorSchedule = async (id, params = {}) => {
  return api.get(`/doctors/${id}/schedule`, { params })
}

export default {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorSchedule,
}
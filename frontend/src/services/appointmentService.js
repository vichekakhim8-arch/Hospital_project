import api from './api'

export const getAppointments = async (params = {}) => {
  return api.get('/appointments', { params })
}

export const getAppointment = async (id) => {
  return api.get(`/appointments/${id}`)
}

export const createAppointment = async (payload) => {
  return api.post('/appointments', payload)
}

export const updateAppointment = async (id, payload) => {
  return api.put(`/appointments/${id}`, payload)
}

export const deleteAppointment = async (id) => {
  return api.delete(`/appointments/${id}`)
}

export const updateAppointmentStatus = async (id, status) => {
  return api.patch(`/appointments/${id}/status`, { status })
}

export const cancelAppointment = async (id, payload = {}) => {
  return api.post(`/appointments/${id}/cancel`, payload)
}

export default {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  deleteAppointment,
  updateAppointmentStatus,
  cancelAppointment,
}
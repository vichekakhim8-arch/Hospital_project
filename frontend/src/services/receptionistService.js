import api from './api'

const BASE = '/receptionist'

export const getPatients = async (params = {}) => {
  const response = await api.get(`${BASE}/patients`, { params })
  return response.data
}

export const getPatient = async (id) => {
  const response = await api.get(`${BASE}/patients/${id}`)
  return response.data
}

export const createPatient = async (payload) => {
  const response = await api.post(`${BASE}/patients`, payload)
  return response.data
}

export const updatePatient = async (id, payload) => {
  const response = await api.put(`${BASE}/patients/${id}`, payload)
  return response.data
}

export const getAppointments = async (params = {}) => {
  const response = await api.get(`${BASE}/appointments`, { params })
  return response.data
}

export const createAppointment = async (payload) => {
  const response = await api.post(`${BASE}/appointments`, payload)
  return response.data
}

export const updateAppointment = async (id, payload) => {
  const response = await api.put(`${BASE}/appointments/${id}`, payload)
  return response.data
}

export const cancelAppointment = async (id, payload) => {
  const response = await api.post(`${BASE}/appointments/${id}/cancel`, payload)
  return response.data
}

export const getQueues = async (params = {}) => {
  const response = await api.get(`${BASE}/queue`, { params })
  return response.data
}

export const createQueue = async (payload) => {
  const response = await api.post(`${BASE}/queue`, payload)
  return response.data
}

export const updateQueueStatus = async (id, status) => {
  const response = await api.put(`${BASE}/queue/${id}/status`, { status })
  return response.data
}

export const getNext = async () => {
  const response = await api.get(`${BASE}/queue/next`)
  return response.data
}

export const receptionistService = {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  getAppointments,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  getQueues,
  createQueue,
  updateQueueStatus,
  getNext,
}

export default receptionistService
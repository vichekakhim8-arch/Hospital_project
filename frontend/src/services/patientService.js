import api from './api'

const BASE = '/admin'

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

export const deletePatient = async (id) => {
  const response = await api.delete(`${BASE}/patients/${id}`)
  return response.data
}

export const getPatientProfile = async () => {
  const response = await api.get('/patient/profile')
  return response.data
}

export const updatePatientProfile = async (payload) => {
  const response = await api.put('/patient/profile', payload)
  return response.data
}

export const getMyAppointments = async (params = {}) => {
  const response = await api.get('/patient/appointments', { params })
  return response.data
}

export const getMyHistory = async () => {
  const response = await api.get('/patient/history')
  return response.data
}

export const getMyPrescriptions = async () => {
  const response = await api.get('/patient/prescriptions')
  return response.data
}

export const getMyLabResults = async () => {
  const response = await api.get('/patient/lab-results')
  return response.data
}

export const getMyBilling = async () => {
  const response = await api.get('/patient/billing')
  return response.data
}

export const getMyQueue = async () => {
  const response = await api.get('/patient/queue')
  return response.data
}

export const patientService = {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientProfile,
  updatePatientProfile,
  getMyAppointments,
  getMyHistory,
  getMyPrescriptions,
  getMyLabResults,
  getMyBilling,
  getMyQueue,
}

export default patientService
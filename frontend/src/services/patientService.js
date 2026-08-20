import api from './api'

export const getPatients = async (params = {}) => {
  return api.get('/patients', { params })
}

export const getPatient = async (id) => {
  return api.get(`/patients/${id}`)
}

export const createPatient = async (payload) => {
  return api.post('/patients', payload)
}

export const updatePatient = async (id, payload) => {
  return api.put(`/patients/${id}`, payload)
}

export const deletePatient = async (id) => {
  return api.delete(`/patients/${id}`)
}

export const getPatientHistory = async (id, params = {}) => {
  return api.get(`/patients/${id}/history`, { params })
}

export const getPatientAppointments = async (id, params = {}) => {
  return api.get(`/patients/${id}/appointments`, { params })
}

export const getMyAppointments = async (params = {}) => {
  return api.get('/patient/appointments', { params })
}

export const getMyBilling = async (params = {}) => {
  return api.get('/patient/billing', { params })
}

export const getMyLabResults = async (params = {}) => {
  return api.get('/patient/lab-results', { params })
}

export const getMyHistory = async (params = {}) => {
  return api.get('/patient/history', { params })
}

export const getMyPrescriptions = async (params = {}) => {
  return api.get('/patient/prescriptions', { params })
}

export const getMyQueue = async (params = {}) => {
  return api.get('/patient/queue', { params })
}

export default {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientHistory,
  getPatientAppointments,
  getMyAppointments,
  getMyBilling,
  getMyLabResults,
  getMyHistory,
  getMyPrescriptions,
  getMyQueue,
}
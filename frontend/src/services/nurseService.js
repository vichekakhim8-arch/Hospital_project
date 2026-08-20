import api from './api'

const BASE = '/nurse'

export const getPatients = async (params = {}) => {
  const response = await api.get(`${BASE}/patients`, { params })
  return response.data
}

export const getPatient = async (id) => {
  const response = await api.get(`${BASE}/patients/${id}`)
  return response.data
}

export const getVitalSigns = async (params = {}) => {
  const response = await api.get(`${BASE}/vital-signs`, { params })
  return response.data
}

export const createVitalSign = async (payload) => {
  const response = await api.post(`${BASE}/vital-signs`, payload)
  return response.data
}

export const updateVitalSign = async (id, payload) => {
  const response = await api.put(`${BASE}/vital-signs/${id}`, payload)
  return response.data
}

export const deleteVitalSign = async (id) => {
  const response = await api.delete(`${BASE}/vital-signs/${id}`)
  return response.data
}

export const getMedicalRecords = async (params = {}) => {
  const response = await api.get(`${BASE}/medical-records`, { params })
  return response.data
}

export const nurseService = {
  getPatients,
  getPatient,
  getVitalSigns,
  createVitalSign,
  updateVitalSign,
  deleteVitalSign,
  getMedicalRecords,
}

export default nurseService
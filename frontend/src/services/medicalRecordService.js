import api from './api'

export const getMedicalRecords = async (params = {}) => {
  return api.get('/medical-records', { params })
}

export const getMedicalRecord = async (id) => {
  return api.get(`/medical-records/${id}`)
}

export const createMedicalRecord = async (payload) => {
  return api.post('/medical-records', payload)
}

export const updateMedicalRecord = async (id, payload) => {
  return api.put(`/medical-records/${id}`, payload)
}

export const deleteMedicalRecord = async (id) => {
  return api.delete(`/medical-records/${id}`)
}

export const getDiagnoses = async (params = {}) => {
  return api.get('/diagnosis', { params })
}

export const createDiagnosis = async (payload) => {
  return api.post('/diagnosis', payload)
}

export default {
  getMedicalRecords,
  getMedicalRecord,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
  getDiagnoses,
  createDiagnosis,
}
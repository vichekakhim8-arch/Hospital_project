import api from './api'

export const getMedicalRecords = async (params = {}) => {
  const response = await api.get('/medical-records', { params })
  return response.data
}

export const getMedicalRecord = async (id) => {
  const response = await api.get(`/medical-records/${id}`)
  return response.data
}

export const createMedicalRecord = async (payload) => {
  const response = await api.post('/medical-records', payload)
  return response.data
}

export const updateMedicalRecord = async (id, payload) => {
  const response = await api.put(`/medical-records/${id}`, payload)
  return response.data
}

export const deleteMedicalRecord = async (id) => {
  const response = await api.delete(`/medical-records/${id}`)
  return response.data
}

export const getDiagnoses = async (params = {}) => {
  const response = await api.get('/diagnoses', { params })
  return response.data
}

export const createDiagnosis = async (payload) => {
  const response = await api.post('/diagnoses', payload)
  return response.data
}

export const updateDiagnosis = async (id, payload) => {
  const response = await api.put(`/diagnoses/${id}`, payload)
  return response.data
}

export const deleteDiagnosis = async (id) => {
  const response = await api.delete(`/diagnoses/${id}`)
  return response.data
}

export const getPrescriptions = async (params = {}) => {
  const response = await api.get('/prescriptions', { params })
  return response.data
}

export const getPrescription = async (id) => {
  const response = await api.get(`/prescriptions/${id}`)
  return response.data
}

export const createPrescription = async (payload) => {
  const response = await api.post('/prescriptions', payload)
  return response.data
}

export const updatePrescription = async (id, payload) => {
  const response = await api.put(`/prescriptions/${id}`, payload)
  return response.data
}

export const deletePrescription = async (id) => {
  const response = await api.delete(`/prescriptions/${id}`)
  return response.data
}

export const getVitalSigns = async (params = {}) => {
  const response = await api.get('/vital-signs', { params })
  return response.data
}

export const createVitalSign = async (payload) => {
  const response = await api.post('/vital-signs', payload)
  return response.data
}

export const updateVitalSign = async (id, payload) => {
  const response = await api.put(`/vital-signs/${id}`, payload)
  return response.data
}

export const deleteVitalSign = async (id) => {
  const response = await api.delete(`/vital-signs/${id}`)
  return response.data
}

export const medicalService = {
  getMedicalRecords,
  getMedicalRecord,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
  getDiagnoses,
  createDiagnosis,
  updateDiagnosis,
  deleteDiagnosis,
  getPrescriptions,
  getPrescription,
  createPrescription,
  updatePrescription,
  deletePrescription,
  getVitalSigns,
  createVitalSign,
  updateVitalSign,
  deleteVitalSign,
}

export default medicalService
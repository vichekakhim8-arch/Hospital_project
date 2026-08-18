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

export default {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
}

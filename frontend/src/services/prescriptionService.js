import api from './api'

export const getPrescriptions = async (params = {}) => {
  return api.get('/prescriptions', { params })
}

export const getPrescription = async (id) => {
  return api.get(`/prescriptions/${id}`)
}

export const createPrescription = async (payload) => {
  return api.post('/prescriptions', payload)
}

export const updatePrescription = async (id, payload) => {
  return api.put(`/prescriptions/${id}`, payload)
}

export const deletePrescription = async (id) => {
  return api.delete(`/prescriptions/${id}`)
}

export default {
  getPrescriptions,
  getPrescription,
  createPrescription,
  updatePrescription,
  deletePrescription,
}
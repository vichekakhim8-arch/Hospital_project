import api from './api'

const BASE = '/laboratory'

export const getPatients = async (params = {}) => {
  const response = await api.get(`${BASE}/patients`, { params })
  return response.data
}

export const getDashboard = async () => {
  const response = await api.get('/reports/summary')
  return response.data
}

export const getTests = async (params = {}) => {
  const response = await api.get(`${BASE}/tests`, { params })
  return response.data
}

export const createTest = async (payload) => {
  const response = await api.post(`${BASE}/tests`, payload)
  return response.data
}

export const updateTest = async (id, payload) => {
  const response = await api.put(`${BASE}/tests/${id}`, payload)
  return response.data
}

export const deleteTest = async (id) => {
  const response = await api.delete(`${BASE}/tests/${id}`)
  return response.data
}

export const getRequests = async (params = {}) => {
  const response = await api.get(`${BASE}/requests`, { params })
  return response.data
}

export const getRequest = async (id) => {
  const response = await api.get(`${BASE}/requests/${id}`)
  return response.data
}

export const createRequest = async (payload) => {
  const response = await api.post(`${BASE}/requests`, payload)
  return response.data
}

export const updateRequest = async (id, payload) => {
  const response = await api.put(`${BASE}/requests/${id}`, payload)
  return response.data
}

export const deleteRequest = async (id) => {
  const response = await api.delete(`${BASE}/requests/${id}`)
  return response.data
}

export const getResults = async (params = {}) => {
  const response = await api.get(`${BASE}/results`, { params })
  return response.data
}

export const getResult = async (id) => {
  const response = await api.get(`${BASE}/results/${id}`)
  return response.data
}

export const submitResult = async (requestId, payload) => {
  const response = await api.post(`${BASE}/requests/${requestId}/results`, payload)
  return response.data
}

export const updateResult = async (id, payload) => {
  const response = await api.put(`${BASE}/results/${id}`, payload)
  return response.data
}

export const deleteResult = async (id) => {
  const response = await api.delete(`${BASE}/results/${id}`)
  return response.data
}

export const laboratoryService = {
  getPatients,
  getDashboard,
  getTests,
  createTest,
  updateTest,
  deleteTest,
  getRequests,
  getRequest,
  createRequest,
  updateRequest,
  deleteRequest,
  getResults,
  getResult,
  submitResult,
  updateResult,
  deleteResult,
}

export default laboratoryService
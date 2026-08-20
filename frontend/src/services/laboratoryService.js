import api from './api'

/* ── Tests ── */
export const getTests = async (params = {}) => api.get('/laboratory/tests', { params })

export const getTest = async (id) => api.get(`/laboratory/tests/${id}`)

export const createTest = async (payload) => api.post('/laboratory/tests', payload)

export const updateTest = async (id, payload) => api.put(`/laboratory/tests/${id}`, payload)

export const deleteTest = async (id) => api.delete(`/laboratory/tests/${id}`)

/* ── Requests ── */
export const getRequests = async (params = {}) => api.get('/laboratory/requests', { params })

export const createRequest = async (payload) => api.post('/laboratory/requests', payload)

export const updateRequestStatus = async (id, status) =>
  api.patch(`/laboratory/requests/${id}/status`, { status })

/* ── Results ── */
export const getResults = async (params = {}) => api.get('/laboratory/results', { params })

export const createResult = async (payload) => api.post('/laboratory/results', payload)

export const updateResult = async (id, payload) => api.put(`/laboratory/results/${id}`, payload)

export default {
  getTests,
  getTest,
  createTest,
  updateTest,
  deleteTest,
  getRequests,
  createRequest,
  updateRequestStatus,
  getResults,
  createResult,
  updateResult,
}
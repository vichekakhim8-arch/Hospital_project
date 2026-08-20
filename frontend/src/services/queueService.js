import api from './api'

export const getQueue = async (params = {}) => {
  return api.get('/queue', { params })
}

export const getQueueDisplay = async (params = {}) => {
  return api.get('/queue/display', { params })
}

export const createQueueEntry = async (payload) => {
  return api.post('/queue', payload)
}

export const updateQueueEntry = async (id, payload) => {
  return api.put(`/queue/${id}`, payload)
}

export const deleteQueueEntry = async (id) => {
  return api.delete(`/queue/${id}`)
}

export const callNext = async (params = {}) => {
  return api.post('/queue/call-next', params)
}

export const getQueueSettings = async () => {
  return api.get('/queue/settings')
}

export const updateQueueSettings = async (payload) => {
  return api.put('/queue/settings', payload)
}

export default {
  getQueue,
  getQueueDisplay,
  createQueueEntry,
  updateQueueEntry,
  deleteQueueEntry,
  callNext,
  getQueueSettings,
  updateQueueSettings,
}
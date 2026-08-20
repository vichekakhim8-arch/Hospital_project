import api from './api'

export const getQueues = async (params = {}) => {
  const response = await api.get('/queue', { params })
  return response.data
}

export const createQueue = async (payload) => {
  const response = await api.post('/queue', payload)
  return response.data
}

export const getNext = async () => {
  const response = await api.get('/queue/next')
  return response.data
}

export const updateQueueStatus = async (id, status) => {
  const response = await api.put(`/queue/${id}/status`, { status })
  return response.data
}

export const getQueueDisplay = async () => {
  const response = await api.get('/public/queue-display')
  return response.data
}

export const queueService = {
  getQueues,
  createQueue,
  getNext,
  updateQueueStatus,
  getQueueDisplay,
}

export default queueService
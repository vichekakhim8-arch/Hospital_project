import api from './api'

export const getSettings = async (params = {}) => {
  return api.get('/settings', { params })
}

export const updateSettings = async (payload) => {
  return api.put('/settings', payload)
}

export default {
  getSettings,
  updateSettings,
}
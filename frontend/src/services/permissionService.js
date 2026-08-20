import api from './api'

export const getPermissions = async (params = {}) => {
  return api.get('/permissions', { params })
}

export const updatePermissions = async (payload) => {
  return api.put('/permissions', payload)
}

export const createPermission = async (payload) => {
  return api.post('/permissions', payload)
}

export const updatePermission = async (id, payload) => {
  return api.put(`/permissions/${id}`, payload)
}

export const deletePermission = async (id) => {
  return api.delete(`/permissions/${id}`)
}

export default {
  getPermissions,
  updatePermissions,
  createPermission,
  updatePermission,
  deletePermission,
}
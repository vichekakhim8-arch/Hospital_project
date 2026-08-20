import api from './api'

export const getRoles = async (params = {}) => {
  return api.get('/roles', { params })
}

export const getRole = async (id) => {
  return api.get(`/roles/${id}`)
}

export const createRole = async (payload) => {
  return api.post('/roles', payload)
}

export const updateRole = async (id, payload) => {
  return api.put(`/roles/${id}`, payload)
}

export const deleteRole = async (id) => {
  return api.delete(`/roles/${id}`)
}

export default {
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
}
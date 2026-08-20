import api from './api'

const BASE = '/admin'

export const getUsers = async (params = {}) => {
  const response = await api.get(`${BASE}/users`, { params })
  return response.data
}

export const getUser = async (id) => {
  const response = await api.get(`${BASE}/users/${id}`)
  return response.data
}

export const createUser = async (payload) => {
  const response = await api.post(`${BASE}/users`, payload)
  return response.data
}

export const updateUser = async (id, payload) => {
  const response = await api.put(`${BASE}/users/${id}`, payload)
  return response.data
}

export const deleteUser = async (id) => {
  const response = await api.delete(`${BASE}/users/${id}`)
  return response.data
}

export const getRoles = async (params = {}) => {
  const response = await api.get(`${BASE}/roles`, { params })
  return response.data
}

export const getRole = async (id) => {
  const response = await api.get(`${BASE}/roles/${id}`)
  return response.data
}

export const createRole = async (payload) => {
  const response = await api.post(`${BASE}/roles`, payload)
  return response.data
}

export const updateRole = async (id, payload) => {
  const response = await api.put(`${BASE}/roles/${id}`, payload)
  return response.data
}

export const deleteRole = async (id) => {
  const response = await api.delete(`${BASE}/roles/${id}`)
  return response.data
}

export const getPermissions = async (params = {}) => {
  const response = await api.get(`${BASE}/permissions`, { params })
  return response.data
}

export const createPermission = async (payload) => {
  const response = await api.post(`${BASE}/permissions`, payload)
  return response.data
}

export const updatePermission = async (id, payload) => {
  const response = await api.put(`${BASE}/permissions/${id}`, payload)
  return response.data
}

export const deletePermission = async (id) => {
  const response = await api.delete(`${BASE}/permissions/${id}`)
  return response.data
}

export const getSettings = async () => {
  const response = await api.get(`${BASE}/settings`)
  return response.data
}

export const updateSettings = async (settings) => {
  const response = await api.put(`${BASE}/settings`, { settings })
  return response.data
}

export const getQueueSettings = async () => {
  const response = await api.get(`${BASE}/queue-settings`)
  return response.data
}

export const updateQueueSettings = async (payload) => {
  const response = await api.put(`${BASE}/queue-settings`, payload)
  return response.data
}

export const userService = {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getRoles,
  getRole,
  createRole,
  updateRole,
  deleteRole,
  getPermissions,
  createPermission,
  updatePermission,
  deletePermission,
  getSettings,
  updateSettings,
  getQueueSettings,
  updateQueueSettings,
}

export default userService
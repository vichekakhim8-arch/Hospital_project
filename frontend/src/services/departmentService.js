import api from './api'

export const getDepartments = async (params = {}) => {
  return api.get('/departments', { params })
}

export const getDepartment = async (id) => {
  return api.get(`/departments/${id}`)
}

export const createDepartment = async (payload) => {
  return api.post('/departments', payload)
}

export const updateDepartment = async (id, payload) => {
  return api.put(`/departments/${id}`, payload)
}

export const deleteDepartment = async (id) => {
  return api.delete(`/departments/${id}`)
}

export default {
  getDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
}
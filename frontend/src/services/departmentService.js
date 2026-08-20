import api from './api'

const BASE = '/admin'

export const getDepartments = async (params = {}) => {
  const response = await api.get(`${BASE}/departments`, { params })
  return response.data
}

export const getDepartment = async (id) => {
  const response = await api.get(`${BASE}/departments/${id}`)
  return response.data
}

export const createDepartment = async (payload) => {
  const response = await api.post(`${BASE}/departments`, payload)
  return response.data
}

export const updateDepartment = async (id, payload) => {
  const response = await api.put(`${BASE}/departments/${id}`, payload)
  return response.data
}

export const deleteDepartment = async (id) => {
  const response = await api.delete(`${BASE}/departments/${id}`)
  return response.data
}

export const departmentService = {
  getDepartments,
  getDepartment,
  createDepartment,
  updateDepartment,
  deleteDepartment,
}

export default departmentService
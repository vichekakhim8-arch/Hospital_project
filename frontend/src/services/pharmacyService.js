import api from './api'

const BASE = '/pharmacy'

export const getDashboard = async () => {
  const response = await api.get(`${BASE}/dashboard`)
  return response.data
}

export const getMedicines = async (params = {}) => {
  const response = await api.get(`${BASE}/medicines`, { params })
  return response.data
}

export const getMedicine = async (id) => {
  const response = await api.get(`${BASE}/medicines/${id}`)
  return response.data
}

export const createMedicine = async (payload) => {
  const response = await api.post(`${BASE}/medicines`, payload)
  return response.data
}

export const updateMedicine = async (id, payload) => {
  const response = await api.put(`${BASE}/medicines/${id}`, payload)
  return response.data
}

export const deleteMedicine = async (id) => {
  const response = await api.delete(`${BASE}/medicines/${id}`)
  return response.data
}

export const getCategories = async (params = {}) => {
  const response = await api.get(`${BASE}/categories`, { params })
  return response.data
}

export const createCategory = async (payload) => {
  const response = await api.post(`${BASE}/categories`, payload)
  return response.data
}

export const updateCategory = async (id, payload) => {
  const response = await api.put(`${BASE}/categories/${id}`, payload)
  return response.data
}

export const deleteCategory = async (id) => {
  const response = await api.delete(`${BASE}/categories/${id}`)
  return response.data
}

export const getSuppliers = async (params = {}) => {
  const response = await api.get(`${BASE}/suppliers`, { params })
  return response.data
}

export const createSupplier = async (payload) => {
  const response = await api.post(`${BASE}/suppliers`, payload)
  return response.data
}

export const updateSupplier = async (id, payload) => {
  const response = await api.put(`${BASE}/suppliers/${id}`, payload)
  return response.data
}

export const deleteSupplier = async (id) => {
  const response = await api.delete(`${BASE}/suppliers/${id}`)
  return response.data
}

export const getStock = async (params = {}) => {
  const response = await api.get(`${BASE}/stock`, { params })
  return response.data
}

export const addStock = async (payload) => {
  const response = await api.post(`${BASE}/stock`, payload)
  return response.data
}

export const getSales = async (params = {}) => {
  const response = await api.get(`${BASE}/sales`, { params })
  return response.data
}

export const getSale = async (id) => {
  const response = await api.get(`${BASE}/sales/${id}`)
  return response.data
}

export const createSale = async (payload) => {
  const response = await api.post(`${BASE}/sales`, payload)
  return response.data
}

export const getPayments = async (params = {}) => {
  const response = await api.get(`${BASE}/payments`, { params })
  return response.data
}

export const pharmacyService = {
  getDashboard,
  getMedicines,
  getMedicine,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getStock,
  addStock,
  getSales,
  getSale,
  createSale,
  getPayments,
}

export default pharmacyService
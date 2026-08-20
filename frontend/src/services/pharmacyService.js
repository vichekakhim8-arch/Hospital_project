import api from './api'

/* ── Medicines ── */
export const getMedicines = async (params = {}) => api.get('/pharmacy/medicines', { params })

export const getMedicine = async (id) => api.get(`/pharmacy/medicines/${id}`)

export const createMedicine = async (payload) => api.post('/pharmacy/medicines', payload)

export const updateMedicine = async (id, payload) => api.put(`/pharmacy/medicines/${id}`, payload)

export const deleteMedicine = async (id) => api.delete(`/pharmacy/medicines/${id}`)

/* ── Categories ── */
export const getCategories = async (params = {}) => api.get('/pharmacy/categories', { params })

export const createCategory = async (payload) => api.post('/pharmacy/categories', payload)

export const updateCategory = async (id, payload) => api.put(`/pharmacy/categories/${id}`, payload)

export const deleteCategory = async (id) => api.delete(`/pharmacy/categories/${id}`)

/* ── Suppliers ── */
export const getSuppliers = async (params = {}) => api.get('/pharmacy/suppliers', { params })

export const createSupplier = async (payload) => api.post('/pharmacy/suppliers', payload)

export const updateSupplier = async (id, payload) => api.put(`/pharmacy/suppliers/${id}`, payload)

export const deleteSupplier = async (id) => api.delete(`/pharmacy/suppliers/${id}`)

/* ── Stock ── */
export const getStock = async (params = {}) => api.get('/pharmacy/stock', { params })

export const adjustStock = async (id, payload) => api.post(`/pharmacy/stock/${id}/adjust`, payload)

/* ── Sales / POS ── */
export const getSales = async (params = {}) => api.get('/pharmacy/sales', { params })

export const createSale = async (payload) => api.post('/pharmacy/sales', payload)

export const getSale = async (id) => api.get(`/pharmacy/sales/${id}`)

/* ── Prescriptions (pharmacy side) ── */
export const getPrescriptions = async (params = {}) => api.get('/pharmacy/prescriptions', { params })

export const dispensePrescription = async (id, payload) =>
  api.post(`/pharmacy/prescriptions/${id}/dispense`, payload)

export default {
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
  adjustStock,
  getSales,
  createSale,
  getSale,
  getPrescriptions,
  dispensePrescription,
}
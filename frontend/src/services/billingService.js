import api from './api'

const BASE = '/billing'

export const getDashboard = async () => {
  const response = await api.get('/reports/summary')
  return response.data
}

export const getInvoices = async (params = {}) => {
  const response = await api.get(`${BASE}/invoices`, { params })
  return response.data
}

export const getInvoice = async (id) => {
  const response = await api.get(`${BASE}/invoices/${id}`)
  return response.data
}

export const createInvoice = async (payload) => {
  const response = await api.post(`${BASE}/invoices`, payload)
  return response.data
}

export const updateInvoice = async (id, payload) => {
  const response = await api.put(`${BASE}/invoices/${id}`, payload)
  return response.data
}

export const deleteInvoice = async (id) => {
  const response = await api.delete(`${BASE}/invoices/${id}`)
  return response.data
}

export const getPayments = async (params = {}) => {
  const response = await api.get(`${BASE}/payments`, { params })
  return response.data
}

export const payInvoice = async (invoiceId, payload) => {
  const response = await api.post(`${BASE}/invoices/${invoiceId}/pay`, payload)
  return response.data
}

export const getRevenueReport = async (params = {}) => {
  const response = await api.get(`${BASE}/reports/revenue`, { params })
  return response.data
}

export const billingService = {
  getDashboard,
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getPayments,
  payInvoice,
  getRevenueReport,
}

export default billingService
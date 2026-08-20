import api from './api'

/* ── Invoices ── */
export const getInvoices = async (params = {}) => api.get('/billing/invoices', { params })

export const getInvoice = async (id) => api.get(`/billing/invoices/${id}`)

export const createInvoice = async (payload) => api.post('/billing/invoices', payload)

export const updateInvoice = async (id, payload) => api.put(`/billing/invoices/${id}`, payload)

export const deleteInvoice = async (id) => api.delete(`/billing/invoices/${id}`)

/* ── Payments ── */
export const getPayments = async (params = {}) => api.get('/billing/payments', { params })

export const createPayment = async (payload) => api.post('/billing/payments', payload)

/* ── Revenue reports ── */
export const getRevenueReport = async (params = {}) => api.get('/billing/reports/revenue', { params })

export default {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getPayments,
  createPayment,
  getRevenueReport,
}
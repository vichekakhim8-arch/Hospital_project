import api from './api'

export const getSummary = async () => {
  const response = await api.get('/reports/summary')
  return response.data
}

export const getPatientReport = async (params = {}) => {
  const response = await api.get('/reports/patients', { params })
  return response.data
}

export const getRevenueReport = async (params = {}) => {
  const response = await api.get('/reports/revenue', { params })
  return response.data
}

export const getSalesReport = async (params = {}) => {
  const response = await api.get('/reports/sales', { params })
  return response.data
}

export const reportService = {
  getSummary,
  getPatientReport,
  getRevenueReport,
  getSalesReport,
}

export default reportService
import api from './api'

export const getReports = async (params = {}) => api.get('/reports', { params })

export const getPatientReport = async (params = {}) => api.get('/reports/patients', { params })

export const getPharmacyReport = async (params = {}) => api.get('/reports/pharmacy', { params })

export const getRevenueReport = async (params = {}) => api.get('/reports/revenue', { params })

export default {
  getReports,
  getPatientReport,
  getPharmacyReport,
  getRevenueReport,
}
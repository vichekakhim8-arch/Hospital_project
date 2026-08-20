import api from './api'

/**
 * Role-scoped dashboard statistics endpoints.
 * Every module has its own dashboard controller on the backend:
 *   /admin/dashboard, /doctor/dashboard, /pharmacy/dashboard, etc.
 */
export const getAdminDashboard = async (params = {}) => api.get('/admin/dashboard', { params })

export const getDoctorDashboard = async (params = {}) => api.get('/doctor/dashboard', { params })

export const getPharmacyDashboard = async (params = {}) => api.get('/pharmacy/dashboard', { params })

export const getLaboratoryDashboard = async (params = {}) => api.get('/laboratory/dashboard', { params })

export const getBillingDashboard = async (params = {}) => api.get('/billing/dashboard', { params })

export const getSuperAdminDashboard = async (params = {}) => api.get('/super-admin/dashboard', { params })

export const getReceptionistDashboard = async (params = {}) => api.get('/receptionist/dashboard', { params })

export const getNurseDashboard = async (params = {}) => api.get('/nurse/dashboard', { params })

export const getPatientDashboard = async (params = {}) => api.get('/patient/dashboard', { params })

export default {
  getAdminDashboard,
  getDoctorDashboard,
  getPharmacyDashboard,
  getLaboratoryDashboard,
  getBillingDashboard,
  getSuperAdminDashboard,
  getReceptionistDashboard,
  getNurseDashboard,
  getPatientDashboard,
}
import api from './api'

const BASE = '/super-admin'

export const getAuditLogs = async (params = {}) => {
  const response = await api.get(`${BASE}/audit-logs`, { params })
  return response.data
}

export const superAdminService = {
  getAuditLogs,
}

export default superAdminService
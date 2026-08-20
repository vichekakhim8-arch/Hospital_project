import api from './api'

export const getAppointments = async (params = {}) => {
  const response = await api.get('/appointments', { params })
  return response.data
}

export const getAppointment = async (id) => {
  const response = await api.get(`/appointments/${id}`)
  return response.data
}

export const createAppointment = async (payload) => {
  const response = await api.post('/appointments', payload)
  return response.data
}

export const updateAppointment = async (id, payload) => {
  const response = await api.put(`/appointments/${id}`, payload)
  return response.data
}

export const cancelAppointment = async (id, payload) => {
  const response = await api.post(`/appointments/${id}/cancel`, payload)
  return response.data
}

export const deleteAppointment = async (id) => {
  const response = await api.delete(`/appointments/${id}`)
  return response.data
}

export const getAvailableSlots = async (params = {}) => {
  const response = await api.get('/appointments/available-slots', { params })
  return response.data
}

export const getDoctorSchedules = async (doctorId) => {
  const response = await api.get('/appointments/doctor-schedules', { params: { doctor_id: doctorId } })
  return response.data
}

export const getDoctorsByDepartment = async (departmentId) => {
  const response = await api.get('/appointments/doctors-by-department', {
    params: departmentId ? { department_id: departmentId } : {},
  })
  return response.data
}

export const appointmentService = {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  deleteAppointment,
  getAvailableSlots,
  getDoctorSchedules,
  getDoctorsByDepartment,
}

export default appointmentService
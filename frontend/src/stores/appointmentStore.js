import { defineStore } from 'pinia'
import {
  getAppointments,
  getAppointment,
  createAppointment,
  updateAppointment,
  cancelAppointment,
  deleteAppointment,
  getAvailableSlots,
  getDoctorSchedules,
  getDoctorsByDepartment,
} from '../services/appointmentService'

export const useAppointmentStore = defineStore('appointment', {
  state: () => ({
    list: [],
    current: null,
    availableSlots: [],
    doctorSchedules: [],
    departmentDoctors: [],
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      status: '',
      date: '',
      search: '',
      sort_by: 'appointment_date',
      sort_order: 'desc',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAppointments(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getAppointments({ ...this.filters, ...params })
        const data = response ?? {}
        this.list = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.list
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchAppointment(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getAppointment(id)
        this.current = response?.data ?? response
        return this.current
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addAppointment(payload) {
      const response = await createAppointment(payload)
      const appointment = response?.data ?? response
      this.list.unshift(appointment)
      return appointment
    },

    async editAppointment(id, payload) {
      const response = await updateAppointment(id, payload)
      const appointment = response?.data ?? response
      const index = this.list.findIndex((item) => item.id === id)
      if (index !== -1) this.list[index] = { ...this.list[index], ...appointment }
      return appointment
    },

    async cancelAppointment(id, payload) {
      const response = await cancelAppointment(id, payload)
      const appointment = response?.data ?? response
      const index = this.list.findIndex((item) => item.id === id)
      if (index !== -1) this.list[index] = appointment
      return appointment
    },

    async removeAppointment(id) {
      await deleteAppointment(id)
      this.list = this.list.filter((item) => item.id !== id)
    },

    async fetchAvailableSlots(doctorId, date) {
      this.loading = true
      this.error = null
      try {
        const response = await getAvailableSlots({ doctor_id: doctorId, date })
        this.availableSlots = response?.data ?? response ?? []
        return this.availableSlots
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchDoctorSchedules(doctorId) {
      const response = await getDoctorSchedules(doctorId)
      this.doctorSchedules = response?.data ?? response ?? []
      return this.doctorSchedules
    },

    async fetchDoctorsByDepartment(departmentId) {
      const response = await getDoctorsByDepartment(departmentId)
      this.departmentDoctors = response?.data ?? response ?? []
      return this.departmentDoctors
    },

    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    setPage(page) {
      this.pagination.current_page = page
    },
  },
})
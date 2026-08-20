import { defineStore } from 'pinia'
import {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from '../services/appointmentService'

export const useAppointmentStore = defineStore('appointment', {
  state: () => ({
    list: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAppointments(params = {}) {
      this.loading = true
      this.error = null

      try {
        const response = await getAppointments(params)
        this.list = response?.data || response?.appointments || []
        return this.list
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addAppointment(payload) {
      const response = await createAppointment(payload)
      const appointment = response?.data || response
      this.list.unshift(appointment)
      return appointment
    },

    async editAppointment(id, payload) {
      const response = await updateAppointment(id, payload)
      const appointment = response?.data || response
      const index = this.list.findIndex((item) => item.id === id)
      if (index !== -1) this.list[index] = { ...this.list[index], ...appointment }
      return appointment
    },

    async removeAppointment(id) {
      await deleteAppointment(id)
      this.list = this.list.filter((item) => item.id !== id)
    },
  },
})
import { defineStore } from 'pinia'
import { getPatients, createPatient, updatePatient, deletePatient } from '../services/patientService'

export const usePatientStore = defineStore('patient', {
  state: () => ({
    list: [],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchPatients(params = {}) {
      this.loading = true
      this.error = null

      try {
        const response = await getPatients(params)
        this.list = response?.data || response?.patients || []
        return this.list
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addPatient(payload) {
      const response = await createPatient(payload)
      const patient = response?.data || response
      this.list.unshift(patient)
      return patient
    },

    async editPatient(id, payload) {
      const response = await updatePatient(id, payload)
      const patient = response?.data || response
      const index = this.list.findIndex((item) => item.id === id)

      if (index !== -1) {
        this.list[index] = { ...this.list[index], ...patient }
      }

      return patient
    },

    async removePatient(id) {
      await deletePatient(id)
      this.list = this.list.filter((item) => item.id !== id)
    },
  },
})

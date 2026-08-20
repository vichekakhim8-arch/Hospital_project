import { defineStore } from 'pinia'
import {
  getPatients,
  getPatient,
  createPatient,
  updatePatient,
  deletePatient,
  getPatientProfile,
  updatePatientProfile,
} from '../services/patientService'

export const usePatientStore = defineStore('patient', {
  state: () => ({
    list: [],
    current: null,
    profile: null,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      search: '',
      gender: '',
      status: '',
      sort_by: 'id',
      sort_order: 'desc',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchPatients(params = {}) {
      this.loading = true
      this.error = null

      try {
        const response = await getPatients({ ...this.filters, ...params })
        const data = response?.data ?? response ?? {}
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

    async fetchPatient(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getPatient(id)
        this.current = response?.data ?? response
        return this.current
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchProfile() {
      this.loading = true
      this.error = null
      try {
        const response = await getPatientProfile()
        this.profile = response?.data ?? response
        return this.profile
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addPatient(payload) {
      const response = await createPatient(payload)
      const patient = response?.data ?? response
      this.list.unshift(patient)
      return patient
    },

    async editPatient(id, payload) {
      const response = await updatePatient(id, payload)
      const patient = response?.data ?? response
      const index = this.list.findIndex((item) => item.id === id)

      if (index !== -1) {
        this.list[index] = { ...this.list[index], ...patient }
      }
      if (this.current?.id === id) {
        this.current = { ...this.current, ...patient }
      }

      return patient
    },

    async editProfile(payload) {
      const response = await updatePatientProfile(payload)
      this.profile = response?.data ?? response
      return this.profile
    },

    async removePatient(id) {
      await deletePatient(id)
      this.list = this.list.filter((item) => item.id !== id)
    },

    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    setPage(page) {
      this.pagination.current_page = page
    },
  },
})
import { defineStore } from 'pinia'
import { getHome, getDepartments, getDepartment, getDoctors, getDoctor } from '../services/publicService'

export const usePublicStore = defineStore('public', {
  state: () => ({
    hospital: {},
    stats: {},
    departments: [],
    doctors: [],
    services: [],
    articles: [],
    doctor: null,
    department: null,
    doctorPagination: {
      current_page: 1,
      last_page: 1,
      per_page: 12,
      total: 0,
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchHome() {
      this.loading = true
      this.error = null
      try {
        const response = await getHome()
        const data = response?.data ?? response ?? {}
        this.hospital = data.hospital || {}
        this.stats = data.stats || {}
        this.departments = data.departments || []
        this.doctors = data.doctors || []
        this.services = data.services || []
        this.articles = data.articles || []
        return data
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchDepartments() {
      this.loading = true
      this.error = null
      try {
        const response = await getDepartments()
        this.departments = response?.data ?? response ?? []
        return this.departments
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchDepartment(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getDepartment(id)
        this.department = response?.data ?? response
        return this.department
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchDoctors(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getDoctors(params)
        const data = response?.data ?? response ?? {}
        this.doctors = data.data || []
        this.doctorPagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 12,
          total: data.total || 0,
        }
        return this.doctors
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchDoctor(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getDoctor(id)
        this.doctor = response?.data ?? response
        return this.doctor
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },
  },
})
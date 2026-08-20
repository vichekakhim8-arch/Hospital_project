import { defineStore } from 'pinia'
import {
  getDoctors,
  getDoctor,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDashboard,
  getSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
} from '../services/doctorService'

export const useDoctorStore = defineStore('doctor', {
  state: () => ({
    list: [],
    current: null,
    dashboard: null,
    schedules: [],
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      search: '',
      department_id: '',
      status: '',
      sort_by: 'name',
      sort_order: 'asc',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchDoctors(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getDoctors({ ...this.filters, ...params })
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

    async fetchDoctor(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getDoctor(id)
        this.current = response?.data ?? response
        return this.current
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchDashboard() {
      this.loading = true
      this.error = null
      try {
        const response = await getDashboard()
        this.dashboard = response?.data ?? response
        return this.dashboard
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchSchedules() {
      this.loading = true
      this.error = null
      try {
        const response = await getSchedules()
        this.schedules = response?.data ?? response ?? []
        return this.schedules
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addSchedule(payload) {
      const response = await createSchedule(payload)
      const schedule = response?.data ?? response
      this.schedules = this.schedules.filter((s) => s.day_of_week !== schedule.day_of_week)
      this.schedules.push(schedule)
      return schedule
    },

    async editSchedule(id, payload) {
      const response = await updateSchedule(id, payload)
      const schedule = response?.data ?? response
      const index = this.schedules.findIndex((s) => s.id === id)
      if (index !== -1) this.schedules[index] = schedule
      return schedule
    },

    async removeSchedule(id) {
      await deleteSchedule(id)
      this.schedules = this.schedules.filter((s) => s.id !== id)
    },

    async addDoctor(payload) {
      const response = await createDoctor(payload)
      const doctor = response?.data ?? response
      this.list.unshift(doctor)
      return doctor
    },

    async editDoctor(id, payload) {
      const response = await updateDoctor(id, payload)
      const doctor = response?.data ?? response
      const index = this.list.findIndex((item) => item.id === id)
      if (index !== -1) this.list[index] = { ...this.list[index], ...doctor }
      return doctor
    },

    async removeDoctor(id) {
      await deleteDoctor(id)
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
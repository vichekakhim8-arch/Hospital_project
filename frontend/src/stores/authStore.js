import { defineStore } from 'pinia'
import { login as loginRequest, getProfile, logout as logoutRequest } from '../services/authService'

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('smart_hospital_user') || 'null'),
    token: localStorage.getItem('smart_hospital_token') || '',
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token),
  },

  actions: {
    async login(credentials) {
      this.loading = true
      this.error = null

      try {
        const response = await loginRequest(credentials)
        const token = response?.token || response?.data?.token || ''
        const user = response?.user || response?.data?.user || null

        this.token = token
        this.user = user

        if (token) localStorage.setItem('smart_hospital_token', token)
        if (user) localStorage.setItem('smart_hospital_user', JSON.stringify(user))

        return response
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchProfile() {
      if (!this.token) return null

      try {
        const user = await getProfile()
        this.user = user?.data || user?.user || user
        localStorage.setItem('smart_hospital_user', JSON.stringify(this.user))
        return this.user
      } catch (error) {
        this.error = error.message
        throw error
      }
    },

    async logout() {
      try {
        await logoutRequest()
      } finally {
        this.user = null
        this.token = ''
        this.error = null
        localStorage.removeItem('smart_hospital_token')
        localStorage.removeItem('smart_hospital_user')
      }
    },
  },
})

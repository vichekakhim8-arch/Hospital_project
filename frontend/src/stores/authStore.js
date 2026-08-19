import { defineStore } from 'pinia'
import { login as loginRequest, getProfile, logout as logoutRequest } from '../services/authService'

const ROLE_ALIASES = {
  'super admin': 'super-admin',
  'super-admin': 'super-admin',
  superadmin: 'super-admin',
  administrator: 'admin',
  admin: 'admin',
  doctor: 'doctor',
  nurse: 'nurse',
  pharmacy: 'pharmacy',
  pharmacist: 'pharmacy',
  receptionist: 'receptionist',
  reception: 'receptionist',
  patient: 'patient',
}

export const normalizeRole = (role = '') => {
  const clean = String(role || '').trim().toLowerCase()
  if (!clean) return 'admin'
  return ROLE_ALIASES[clean] || 'admin'
}

export const getDashboardRouteForRole = (role = '') => {
  const normalized = normalizeRole(role)
  const routes = {
    'super-admin': '/super-admin/dashboard',
    admin: '/admin/dashboard',
    doctor: '/doctor/dashboard',
    nurse: '/nurse/dashboard',
    pharmacist: '/pharmacy/dashboard',
    pharmacy: '/pharmacy/dashboard',
    receptionist: '/receptionist/dashboard',
    patient: '/patient/dashboard',
  }

  return routes[normalized] || '/admin/dashboard'
}

export const createDemoUser = (payload = {}) => {
  const email = String(payload.email || 'admin@smart-hospital.com').trim().toLowerCase()
  const role = normalizeRole(payload.role)
  const displayName = payload.name || email.split('@')[0].replace(/[._-]/g, ' ')

  return {
    id: payload.id || Date.now(),
    name: displayName,
    email,
    role: role === 'super-admin' ? 'Super Admin' : role.charAt(0).toUpperCase() + role.slice(1),
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: (() => {
      try {
        return JSON.parse(localStorage.getItem('smart_hospital_user') || 'null')
      } catch {
        return null
      }
    })(),
    token: localStorage.getItem('smart_hospital_token') || '',
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user),
  },

  actions: {
    async login(credentials) {
      this.loading = true
      this.error = null

      try {
        const user = createDemoUser(credentials)
        const token = `demo-token-${Date.now()}`

        this.token = token
        this.user = user

        localStorage.setItem('smart_hospital_token', token)
        localStorage.setItem('smart_hospital_user', JSON.stringify(user))

        return { user, token }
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
        const user = this.user || JSON.parse(localStorage.getItem('smart_hospital_user') || 'null')
        this.user = user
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

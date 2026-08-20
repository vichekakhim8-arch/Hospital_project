import { defineStore } from 'pinia'
import {
  login as loginRequest,
  register as registerRequest,
  getProfile,
  logout as logoutRequest,
} from '../services/authService'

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
  'lab-technician': 'laboratory',
  laboratory: 'laboratory',
  lab: 'laboratory',
  billing: 'billing',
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
    pharmacy: '/pharmacy/dashboard',
    laboratory: '/laboratory/dashboard',
    billing: '/billing/dashboard',
    receptionist: '/receptionist/dashboard',
    patient: '/patient/dashboard',
  }
  return routes[normalized] || '/admin/dashboard'
}

const persistUser = (user) => {
  localStorage.setItem('smart_hospital_user', JSON.stringify(user))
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
    userRole: (state) => normalizeRole(state.user?.role),
  },
  actions: {
    _applySession(result) {
      this.token = result.token
      this.user = result.user
      localStorage.setItem('smart_hospital_token', result.token)
      persistUser(result.user)
    },
    async login(credentials) {
      this.loading = true
      this.error = null
      try {
        const result = await loginRequest(credentials)
        this._applySession(result)
        return result
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },
    async register(payload) {
      this.loading = true
      this.error = null
      try {
        const result = await registerRequest(payload)
        this._applySession(result)
        return result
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
        this.user = user
        persistUser(user)
        return user
      } catch (error) {
        this.error = error.message
        throw error
      }
    },
    setUser(user) {
      this.user = user
      persistUser(user)
    },
    async logout() {
      try {
        await logoutRequest()
      } catch {
        // ignore network errors during logout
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
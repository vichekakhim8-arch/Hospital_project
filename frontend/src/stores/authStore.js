import { defineStore } from 'pinia'
import { login as loginRequest, getProfile, logout as logoutRequest, register as registerRequest } from '../services/authService'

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
  'lab-technician': 'lab-technician',
  'lab technician': 'lab-technician',
  lab: 'lab-technician',
  patient: 'patient',
}

export const normalizeRole = (role = '') => {
  const clean = String(role || '').trim().toLowerCase()
  if (!clean) return ''
  return ROLE_ALIASES[clean] || clean
}

export const getDashboardRouteForRole = (role = '') => {
  const normalized = normalizeRole(role)
  const routes = {
    'super-admin': '/super-admin/dashboard',
    admin: '/admin/dashboard',
    doctor: '/doctor/dashboard',
    nurse: '/nurse/dashboard',
    pharmacy: '/pharmacy/dashboard',
    receptionist: '/receptionist/dashboard',
    'lab-technician': '/laboratory/dashboard',
    patient: '/patient/dashboard',
  }

  return routes[normalized] || '/login'
}

const TOKEN_KEY = 'smart_hospital_token'
const USER_KEY = 'smart_hospital_user'

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}

/**
 * Extracts a token from a login response regardless of the backend's envelope
 * ({ token }, { access_token }, { data: { token } }, ...).
 */
function extractToken(payload) {
  if (!payload || typeof payload !== 'object') return ''
  const direct = payload.token || payload.access_token || payload.accessToken
  if (direct) return String(direct)
  const nested = payload.data
  if (nested && typeof nested === 'object') {
    return String(nested.token || nested.access_token || nested.accessToken || '')
  }
  return ''
}

/** Maps the backend user payload (id, name, email, role, ...) to the app user. */
function normalizeUser(payload = {}) {
  const source = payload?.user || payload?.data?.user || payload
  return {
    id: source.id ?? null,
    name: source.name || source.first_name || 'User',
    email: source.email || '',
    role: source.role || '',
  }
}

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: readStoredUser(),
    token: localStorage.getItem(TOKEN_KEY) || '',
    loading: false,
    error: null,
  }),

  getters: {
    isAuthenticated: (state) => Boolean(state.token && state.user),
    role: (state) => normalizeRole(state.user?.role),
    isSuperAdmin: (state) => normalizeRole(state.user?.role) === 'super-admin',
  },

  actions: {
    /** Returns true when the current user holds one of the given roles. */
    hasRole(...roles) {
      const current = this.role
      if (!current) return false
      if (current === 'super-admin') return true
      return roles.map(normalizeRole).includes(current)
    },

    persist(token, user) {
      this.token = token
      this.user = user
      try {
        localStorage.setItem(TOKEN_KEY, token)
        localStorage.setItem(USER_KEY, JSON.stringify(user))
      } catch {
        /* storage unavailable — session stays in memory */
      }
    },

    async login(credentials) {
      this.loading = true
      this.error = null

      try {
        const response = await loginRequest(credentials)
        const token = extractToken(response)
        const user = normalizeUser(response)

        if (!token || !user.role) {
          throw new Error('The server response did not include a session token.')
        }

        this.persist(token, user)
        return { user, token }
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
        const response = await registerRequest(payload)
        const token = extractToken(response)
        const user = normalizeUser(response)

        if (token && user.role) {
          this.persist(token, user)
        }

        return { user, token }
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    /** Refresh the authenticated user from GET /api/user. */
    async fetchProfile() {
      if (!this.token) return null

      try {
        const response = await getProfile()
        const user = normalizeUser(response)
        this.user = user
        try {
          localStorage.setItem(USER_KEY, JSON.stringify(user))
        } catch {
          /* ignore */
        }
        return this.user
      } catch (error) {
        this.error = error.message
        throw error
      }
    },

    async logout() {
      try {
        if (this.token) {
          await logoutRequest()
        }
      } catch {
        /* backend unreachable — local session is cleared regardless */
      } finally {
        this.user = null
        this.token = ''
        this.error = null
        try {
          localStorage.removeItem(TOKEN_KEY)
          localStorage.removeItem(USER_KEY)
        } catch {
          /* ignore */
        }
      }
    },
  },
})
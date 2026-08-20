import { defineStore } from 'pinia'
import {
  getUsers,
  getUser,
  createUser,
  updateUser,
  deleteUser,
  getRoles,
  createRole,
  updateRole,
  deleteRole,
  getPermissions,
  createPermission,
  updatePermission,
  deletePermission,
  getSettings,
  updateSettings,
  getQueueSettings,
  updateQueueSettings,
} from '../services/userService'
import { getAuditLogs } from '../services/superAdminService'

export const useUserStore = defineStore('user', {
  state: () => ({
    users: [],
    roles: [],
    permissions: [],
    settings: [],
    queueSettings: {},
    auditLogs: [],
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      search: '',
      role: '',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchUsers(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getUsers({ ...this.filters, ...params })
        const data = response?.data ?? response ?? {}
        this.users = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.users
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchUser(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getUser(id)
        return response?.data ?? response
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addUser(payload) {
      const response = await createUser(payload)
      const user = response?.data ?? response
      this.users.unshift(user)
      return user
    },

    async editUser(id, payload) {
      const response = await updateUser(id, payload)
      const user = response?.data ?? response
      const index = this.users.findIndex((item) => item.id === id)
      if (index !== -1) this.users[index] = user
      return user
    },

    async removeUser(id) {
      await deleteUser(id)
      this.users = this.users.filter((item) => item.id !== id)
    },

    async fetchRoles(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getRoles(params)
        const data = response?.data ?? response ?? {}
        this.roles = data.data || []
        return this.roles
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addRole(payload) {
      const response = await createRole(payload)
      const role = response?.data ?? response
      this.roles.unshift(role)
      return role
    },

    async editRole(id, payload) {
      const response = await updateRole(id, payload)
      const role = response?.data ?? response
      const index = this.roles.findIndex((item) => item.id === id)
      if (index !== -1) this.roles[index] = role
      return role
    },

    async removeRole(id) {
      await deleteRole(id)
      this.roles = this.roles.filter((item) => item.id !== id)
    },

    async fetchPermissions(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getPermissions(params)
        const data = response?.data ?? response ?? {}
        this.permissions = data.data || []
        return this.permissions
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addPermission(payload) {
      const response = await createPermission(payload)
      const permission = response?.data ?? response
      this.permissions.unshift(permission)
      return permission
    },

    async editPermission(id, payload) {
      const response = await updatePermission(id, payload)
      const permission = response?.data ?? response
      const index = this.permissions.findIndex((item) => item.id === id)
      if (index !== -1) this.permissions[index] = permission
      return permission
    },

    async removePermission(id) {
      await deletePermission(id)
      this.permissions = this.permissions.filter((item) => item.id !== id)
    },

    async fetchSettings() {
      this.loading = true
      this.error = null
      try {
        const response = await getSettings()
        this.settings = response?.data ?? response ?? []
        return this.settings
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async saveSettings(settings) {
      const response = await updateSettings(settings)
      this.settings = response?.data ?? response ?? []
      return this.settings
    },

    async fetchQueueSettings() {
      this.loading = true
      this.error = null
      try {
        const response = await getQueueSettings()
        this.queueSettings = response?.data ?? response ?? {}
        return this.queueSettings
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async saveQueueSettings(payload) {
      const response = await updateQueueSettings(payload)
      this.queueSettings = response?.data ?? response ?? {}
      return this.queueSettings
    },

    async fetchAuditLogs(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getAuditLogs(params)
        const data = response?.data ?? response ?? {}
        this.auditLogs = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.auditLogs
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    setPage(page) {
      this.pagination.current_page = page
    },
  },
})
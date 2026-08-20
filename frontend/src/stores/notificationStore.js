import { defineStore } from 'pinia'
import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from '../services/notificationService'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    items: [],
    loading: false,
    error: null,
  }),

  getters: {
    unreadCount: (state) => state.items.filter((item) => !item.read).length,
  },

  actions: {
    async fetchNotifications(params = {}) {
      this.loading = true
      this.error = null

      try {
        const response = await getNotifications(params)
        const list = response?.data || response?.notifications || []
        this.items = Array.isArray(list) ? list : []
        return this.items
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async markRead(id) {
      try {
        await markAsRead(id)
      } catch {
        /* best-effort: fall through and update locally */
      }
      this.items = this.items.map((item) => (item.id === id ? { ...item, read: true } : item))
    },

    async markAllRead() {
      try {
        await markAllAsRead()
      } catch {
        /* best-effort */
      }
      this.items = this.items.map((item) => ({ ...item, read: true }))
    },

    async removeNotification(id) {
      try {
        await deleteNotification(id)
      } catch {
        /* best-effort */
      }
      this.items = this.items.filter((item) => item.id !== id)
    },
  },
})
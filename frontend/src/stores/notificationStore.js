import { defineStore } from 'pinia'
import { getNotifications, markRead, markAllRead, deleteNotification } from '../services/notificationService'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    notifications: [],
    unreadCount: 0,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    loading: false,
    error: null,
  }),

  getters: {
    unread: (state) => state.unreadCount,
  },

  actions: {
    async fetchNotifications(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getNotifications(params)
        const data = response?.data ?? {}
        this.notifications = data.notifications?.data ?? data.notifications ?? []
        this.unreadCount = data.unread_count ?? 0
        this.pagination = {
          current_page: data.notifications?.current_page ?? 1,
          last_page: data.notifications?.last_page ?? 1,
          per_page: data.notifications?.per_page ?? 20,
          total: data.notifications?.total ?? this.notifications.length,
        }
        return this.notifications
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async markAsRead(id) {
      await markRead(id)
      const notification = this.notifications.find((n) => n.id === id)
      if (notification && !notification.read_at) {
        notification.read_at = new Date().toISOString()
        this.unreadCount = Math.max(0, this.unreadCount - 1)
      }
    },

    async markAllAsRead() {
      await markAllRead()
      this.notifications.forEach((n) => {
        n.read_at = n.read_at || new Date().toISOString()
      })
      this.unreadCount = 0
    },

    async removeNotification(id) {
      await deleteNotification(id)
      this.notifications = this.notifications.filter((n) => n.id !== id)
    },
  },
})
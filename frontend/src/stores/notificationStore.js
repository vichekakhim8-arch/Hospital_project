import { defineStore } from 'pinia'

export const useNotificationStore = defineStore('notification', {
  state: () => ({
    items: [
      { id: 1, title: 'Lab results ready', time: '2 mins ago', read: false },
      { id: 2, title: 'New patient registered', time: '15 mins ago', read: true },
      { id: 3, title: 'Pharmacy restock reminder', time: '1 hour ago', read: false },
    ],
  }),

  getters: {
    unreadCount: (state) => state.items.filter((item) => !item.read).length,
  },

  actions: {
    markAllRead() {
      this.items = this.items.map((item) => ({ ...item, read: true }))
    },
  },
})

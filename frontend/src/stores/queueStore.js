import { defineStore } from 'pinia'
import { getQueues, createQueue, getNext, updateQueueStatus, getQueueDisplay } from '../services/queueService'

export const useQueueStore = defineStore('queue', {
  state: () => ({
    list: [],
    display: {
      now_serving: [],
      calling: [],
      waiting: [],
    },
    next: null,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      status: '',
      date: '',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchQueues(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getQueues({ ...this.filters, ...params })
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

    async addQueue(payload) {
      const response = await createQueue(payload)
      const queue = response?.data ?? response
      this.list.unshift(queue)
      return queue
    },

    async fetchNext() {
      this.loading = true
      this.error = null
      try {
        const response = await getNext()
        this.next = response?.data ?? response
        return this.next
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async updateStatus(id, status) {
      const response = await updateQueueStatus(id, status)
      const queue = response?.data ?? response
      const index = this.list.findIndex((item) => item.id === id)
      if (index !== -1) this.list[index] = queue
      return queue
    },

    async fetchDisplay() {
      this.loading = true
      this.error = null
      try {
        const response = await getQueueDisplay()
        this.display = {
          now_serving: response?.data?.now_serving ?? [],
          calling: response?.data?.calling ?? [],
          waiting: response?.data?.waiting ?? [],
        }
        return this.display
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
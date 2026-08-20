import { defineStore } from 'pinia'
import {
  getTests,
  createTest,
  updateTest,
  deleteTest,
  getRequests,
  getRequest,
  createRequest,
  updateRequest,
  deleteRequest,
  getResults,
  submitResult,
  updateResult,
  deleteResult,
} from '../services/laboratoryService'

export const useLaboratoryStore = defineStore('laboratory', {
  state: () => ({
    tests: [],
    requests: [],
    results: [],
    currentRequest: null,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      search: '',
      status: '',
      category: '',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchTests(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getTests({ ...this.filters, ...params })
        const data = response?.data ?? response ?? {}
        this.tests = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.tests
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addTest(payload) {
      const response = await createTest(payload)
      const test = response?.data ?? response
      this.tests.unshift(test)
      return test
    },

    async editTest(id, payload) {
      const response = await updateTest(id, payload)
      const test = response?.data ?? response
      const index = this.tests.findIndex((item) => item.id === id)
      if (index !== -1) this.tests[index] = test
      return test
    },

    async removeTest(id) {
      await deleteTest(id)
      this.tests = this.tests.filter((item) => item.id !== id)
    },

    async fetchRequests(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getRequests({ ...this.filters, ...params })
        const data = response?.data ?? response ?? {}
        this.requests = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.requests
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchRequest(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getRequest(id)
        this.currentRequest = response?.data ?? response
        return this.currentRequest
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addRequest(payload) {
      const response = await createRequest(payload)
      const request = response?.data ?? response
      this.requests.unshift(request)
      return request
    },

    async editRequest(id, payload) {
      const response = await updateRequest(id, payload)
      const request = response?.data ?? response
      const index = this.requests.findIndex((item) => item.id === id)
      if (index !== -1) this.requests[index] = request
      return request
    },

    async removeRequest(id) {
      await deleteRequest(id)
      this.requests = this.requests.filter((item) => item.id !== id)
    },

    async fetchResults(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getResults(params)
        const data = response?.data ?? response ?? {}
        this.results = data.data || []
        return this.results
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async submitResult(requestId, payload) {
      const response = await submitResult(requestId, payload)
      const result = response?.data ?? response
      this.results.unshift(result)
      return result
    },

    async editResult(id, payload) {
      const response = await updateResult(id, payload)
      const result = response?.data ?? response
      const index = this.results.findIndex((item) => item.id === id)
      if (index !== -1) this.results[index] = result
      return result
    },

    async removeResult(id) {
      await deleteResult(id)
      this.results = this.results.filter((item) => item.id !== id)
    },

    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    setPage(page) {
      this.pagination.current_page = page
    },
  },
})
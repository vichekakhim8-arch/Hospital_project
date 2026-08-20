import { defineStore } from 'pinia'
import {
  getInvoices,
  getInvoice,
  createInvoice,
  updateInvoice,
  deleteInvoice,
  getPayments,
  payInvoice,
  getRevenueReport,
} from '../services/billingService'

export const useBillingStore = defineStore('billing', {
  state: () => ({
    invoices: [],
    payments: [],
    currentInvoice: null,
    revenueReport: null,
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      search: '',
      status: '',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchInvoices(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getInvoices({ ...this.filters, ...params })
        const data = response?.data ?? response ?? {}
        this.invoices = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.invoices
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchInvoice(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getInvoice(id)
        this.currentInvoice = response?.data ?? response
        return this.currentInvoice
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addInvoice(payload) {
      const response = await createInvoice(payload)
      const invoice = response?.data ?? response
      this.invoices.unshift(invoice)
      return invoice
    },

    async editInvoice(id, payload) {
      const response = await updateInvoice(id, payload)
      const invoice = response?.data ?? response
      const index = this.invoices.findIndex((item) => item.id === id)
      if (index !== -1) this.invoices[index] = invoice
      return invoice
    },

    async removeInvoice(id) {
      await deleteInvoice(id)
      this.invoices = this.invoices.filter((item) => item.id !== id)
    },

    async fetchPayments(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getPayments(params)
        const data = response?.data ?? response ?? {}
        this.payments = data.data || []
        return this.payments
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async makePayment(invoiceId, payload) {
      const response = await payInvoice(invoiceId, payload)
      const payment = response?.data ?? response
      this.payments.unshift(payment)
      return payment
    },

    async fetchRevenueReport(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getRevenueReport(params)
        this.revenueReport = response?.data ?? response
        return this.revenueReport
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
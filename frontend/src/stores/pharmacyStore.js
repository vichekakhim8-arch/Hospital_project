import { defineStore } from 'pinia'
import {
  getMedicines,
  createMedicine,
  updateMedicine,
  deleteMedicine,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getStock,
  addStock,
  getSales,
  getSale,
  createSale,
  getPayments,
  getDashboard,
} from '../services/pharmacyService'

export const usePharmacyStore = defineStore('pharmacy', {
  state: () => ({
    dashboard: null,
    medicines: [],
    categories: [],
    suppliers: [],
    stock: [],
    sales: [],
    sale: null,
    payments: [],
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      search: '',
      category_id: '',
      status: '',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchDashboard() {
      this.loading = true
      this.error = null
      try {
        const response = await getDashboard()
        this.dashboard = response?.data ?? response
        return this.dashboard
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchMedicines(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getMedicines({ ...this.filters, ...params })
        const data = response?.data ?? response ?? {}
        this.medicines = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.medicines
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchCategories(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getCategories(params)
        const data = response?.data ?? response ?? {}
        this.categories = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.categories
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchSuppliers(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getSuppliers(params)
        const data = response?.data ?? response ?? {}
        this.suppliers = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.suppliers
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchStock(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getStock(params)
        const data = response?.data ?? response ?? {}
        this.stock = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.stock
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchSales(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getSales(params)
        const data = response?.data ?? response ?? {}
        this.sales = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.sales
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchSale(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getSale(id)
        this.sale = response?.data ?? response
        return this.sale
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchPayments(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getPayments(params)
        const data = response?.data ?? response ?? {}
        this.payments = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.payments
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addMedicine(payload) {
      const response = await createMedicine(payload)
      const medicine = response?.data ?? response
      this.medicines.unshift(medicine)
      return medicine
    },

    async editMedicine(id, payload) {
      const response = await updateMedicine(id, payload)
      const medicine = response?.data ?? response
      const index = this.medicines.findIndex((item) => item.id === id)
      if (index !== -1) this.medicines[index] = { ...this.medicines[index], ...medicine }
      return medicine
    },

    async removeMedicine(id) {
      await deleteMedicine(id)
      this.medicines = this.medicines.filter((item) => item.id !== id)
    },

    async addCategory(payload) {
      const response = await createCategory(payload)
      const category = response?.data ?? response
      this.categories.unshift(category)
      return category
    },

    async editCategory(id, payload) {
      const response = await updateCategory(id, payload)
      const category = response?.data ?? response
      const index = this.categories.findIndex((item) => item.id === id)
      if (index !== -1) this.categories[index] = category
      return category
    },

    async removeCategory(id) {
      await deleteCategory(id)
      this.categories = this.categories.filter((item) => item.id !== id)
    },

    async addSupplier(payload) {
      const response = await createSupplier(payload)
      const supplier = response?.data ?? response
      this.suppliers.unshift(supplier)
      return supplier
    },

    async editSupplier(id, payload) {
      const response = await updateSupplier(id, payload)
      const supplier = response?.data ?? response
      const index = this.suppliers.findIndex((item) => item.id === id)
      if (index !== -1) this.suppliers[index] = supplier
      return supplier
    },

    async removeSupplier(id) {
      await deleteSupplier(id)
      this.suppliers = this.suppliers.filter((item) => item.id !== id)
    },

    async addStock(payload) {
      const response = await addStock(payload)
      return response?.data ?? response
    },

    async makeSale(payload) {
      const response = await createSale(payload)
      const sale = response?.data ?? response
      this.sales.unshift(sale)
      return sale
    },

    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    setPage(page) {
      this.pagination.current_page = page
    },
  },
})
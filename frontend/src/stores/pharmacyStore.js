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
  getSales,
  createSale,
  getPrescriptions,
} from '../services/pharmacyService'

export const usePharmacyStore = defineStore('pharmacy', {
  state: () => ({
    medicines: [],
    categories: [],
    suppliers: [],
    stock: [],
    sales: [],
    prescriptions: [],
    loading: false,
    error: null,
  }),

  getters: {
    lowStockItems: (state) => state.medicines.filter((item) => Number(item.stock || 0) < Number(item.min_stock || 20)),
  },

  actions: {
    async fetchMedicines(params = {}) {
      const response = await getMedicines(params)
      this.medicines = response?.data || response?.medicines || []
      return this.medicines
    },

    async addMedicine(payload) {
      const response = await createMedicine(payload)
      const medicine = response?.data || response
      this.medicines.unshift(medicine)
      return medicine
    },

    async editMedicine(id, payload) {
      const response = await updateMedicine(id, payload)
      const medicine = response?.data || response
      const index = this.medicines.findIndex((item) => item.id === id)
      if (index !== -1) this.medicines[index] = { ...this.medicines[index], ...medicine }
      return medicine
    },

    async removeMedicine(id) {
      await deleteMedicine(id)
      this.medicines = this.medicines.filter((item) => item.id !== id)
    },

    async fetchCategories(params = {}) {
      const response = await getCategories(params)
      this.categories = response?.data || response?.categories || []
      return this.categories
    },

    async addCategory(payload) {
      const response = await createCategory(payload)
      const category = response?.data || response
      this.categories.unshift(category)
      return category
    },

    async editCategory(id, payload) {
      const response = await updateCategory(id, payload)
      const category = response?.data || response
      const index = this.categories.findIndex((item) => item.id === id)
      if (index !== -1) this.categories[index] = { ...this.categories[index], ...category }
      return category
    },

    async removeCategory(id) {
      await deleteCategory(id)
      this.categories = this.categories.filter((item) => item.id !== id)
    },

    async fetchSuppliers(params = {}) {
      const response = await getSuppliers(params)
      this.suppliers = response?.data || response?.suppliers || []
      return this.suppliers
    },

    async addSupplier(payload) {
      const response = await createSupplier(payload)
      const supplier = response?.data || response
      this.suppliers.unshift(supplier)
      return supplier
    },

    async editSupplier(id, payload) {
      const response = await updateSupplier(id, payload)
      const supplier = response?.data || response
      const index = this.suppliers.findIndex((item) => item.id === id)
      if (index !== -1) this.suppliers[index] = { ...this.suppliers[index], ...supplier }
      return supplier
    },

    async removeSupplier(id) {
      await deleteSupplier(id)
      this.suppliers = this.suppliers.filter((item) => item.id !== id)
    },

    async fetchStock(params = {}) {
      const response = await getStock(params)
      this.stock = response?.data || response?.stock || []
      return this.stock
    },

    async fetchSales(params = {}) {
      const response = await getSales(params)
      this.sales = response?.data || response?.sales || []
      return this.sales
    },

    async addSale(payload) {
      const response = await createSale(payload)
      const sale = response?.data || response
      this.sales.unshift(sale)
      return sale
    },

    async fetchPrescriptions(params = {}) {
      const response = await getPrescriptions(params)
      this.prescriptions = response?.data || response?.prescriptions || []
      return this.prescriptions
    },
  },
})
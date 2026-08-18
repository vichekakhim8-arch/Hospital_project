import { defineStore } from 'pinia'

export const usePharmacyStore = defineStore('pharmacy', {
  state: () => ({
    medicines: [
      { id: 1, name: 'Paracetamol', category: 'Pain Relief', stock: 148, price: 12.5 },
      { id: 2, name: 'Amoxicillin', category: 'Antibiotic', stock: 82, price: 22.0 },
      { id: 3, name: 'Vitamin C', category: 'Supplements', stock: 200, price: 9.75 },
    ],
    loading: false,
    error: null,
  }),

  getters: {
    lowStockItems: (state) => state.medicines.filter((item) => item.stock < 50),
  },

  actions: {
    async fetchMedicines() {
      this.loading = true
      this.error = null

      try {
        return this.medicines
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    addMedicine(medicine) {
      this.medicines.unshift({
        id: Date.now(),
        ...medicine,
      })
    },
  },
})

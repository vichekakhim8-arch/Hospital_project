import { defineStore } from 'pinia'
import {
  getMedicalRecords,
  getMedicalRecord,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
  getDiagnoses,
  createDiagnosis,
  updateDiagnosis,
  deleteDiagnosis,
  getPrescriptions,
  getPrescription,
  createPrescription,
  updatePrescription,
  deletePrescription,
  getVitalSigns,
  createVitalSign,
  updateVitalSign,
  deleteVitalSign,
} from '../services/medicalService'

export const useMedicalStore = defineStore('medical', {
  state: () => ({
    records: [],
    record: null,
    diagnoses: [],
    prescriptions: [],
    prescription: null,
    vitalSigns: [],
    pagination: {
      current_page: 1,
      last_page: 1,
      per_page: 20,
      total: 0,
    },
    filters: {
      search: '',
      patient_id: '',
      status: '',
    },
    loading: false,
    error: null,
  }),

  actions: {
    async fetchRecords(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getMedicalRecords({ ...this.filters, ...params })
        const data = response ?? {}
        this.records = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.records
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchRecord(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getMedicalRecord(id)
        this.record = response?.data ?? response
        return this.record
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addRecord(payload) {
      const response = await createMedicalRecord(payload)
      const record = response?.data ?? response
      this.records.unshift(record)
      return record
    },

    async editRecord(id, payload) {
      const response = await updateMedicalRecord(id, payload)
      const record = response?.data ?? response
      const index = this.records.findIndex((item) => item.id === id)
      if (index !== -1) this.records[index] = record
      return record
    },

    async removeRecord(id) {
      await deleteMedicalRecord(id)
      this.records = this.records.filter((item) => item.id !== id)
    },

    async fetchDiagnoses(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getDiagnoses(params)
        const data = response ?? {}
        this.diagnoses = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.diagnoses
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addDiagnosis(payload) {
      const response = await createDiagnosis(payload)
      const diagnosis = response?.data ?? response
      this.diagnoses.unshift(diagnosis)
      return diagnosis
    },

    async editDiagnosis(id, payload) {
      const response = await updateDiagnosis(id, payload)
      const diagnosis = response?.data ?? response
      const index = this.diagnoses.findIndex((item) => item.id === id)
      if (index !== -1) this.diagnoses[index] = diagnosis
      return diagnosis
    },

    async removeDiagnosis(id) {
      await deleteDiagnosis(id)
      this.diagnoses = this.diagnoses.filter((item) => item.id !== id)
    },

    async fetchPrescriptions(params = {}) {
      this.loading = true
      this.error = null
      try {
        const response = await getPrescriptions(params)
        const data = response?.data ?? response ?? {}
        this.prescriptions = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.prescriptions
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async fetchPrescription(id) {
      this.loading = true
      this.error = null
      try {
        const response = await getPrescription(id)
        this.prescription = response?.data ?? response
        return this.prescription
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addPrescription(payload) {
      const response = await createPrescription(payload)
      const prescription = response?.data ?? response
      this.prescriptions.unshift(prescription)
      return prescription
    },

    async editPrescription(id, payload) {
      const response = await updatePrescription(id, payload)
      const prescription = response?.data ?? response
      const index = this.prescriptions.findIndex((item) => item.id === id)
      if (index !== -1) this.prescriptions[index] = prescription
      return prescription
    },

    async removePrescription(id) {
      await deletePrescription(id)
      this.prescriptions = this.prescriptions.filter((item) => item.id !== id)
    },

    async fetchVitalSigns(params = {}) {
      this.loading = true
      this.error = null
try {
        const response = await getPrescriptions(params)
        const data = response ?? {}
        this.prescriptions = data.data || []
        this.pagination = {
          current_page: data.current_page || 1,
          last_page: data.last_page || 1,
          per_page: data.per_page || 20,
          total: data.total || 0,
        }
        return this.prescriptions
      } catch (error) {
        this.error = error.message
        throw error
      } finally {
        this.loading = false
      }
    },

    async addVitalSign(payload) {
      const response = await createVitalSign(payload)
      const vital = response?.data ?? response
      this.vitalSigns.unshift(vital)
      return vital
    },

    async editVitalSign(id, payload) {
      const response = await updateVitalSign(id, payload)
      const vital = response?.data ?? response
      const index = this.vitalSigns.findIndex((item) => item.id === id)
      if (index !== -1) this.vitalSigns[index] = vital
      return vital
    },

    async removeVitalSign(id) {
      await deleteVitalSign(id)
      this.vitalSigns = this.vitalSigns.filter((item) => item.id !== id)
    },

    setFilters(filters) {
      this.filters = { ...this.filters, ...filters }
    },

    setPage(page) {
      this.pagination.current_page = page
    },
  },
})
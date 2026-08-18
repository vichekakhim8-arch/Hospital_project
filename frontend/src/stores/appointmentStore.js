import { defineStore } from 'pinia'

export const useAppointmentStore = defineStore('appointment', {
  state: () => ({
    list: [
      { id: 1, patient: 'Sarah Johnson', doctor: 'Dr. Ahmed', time: '09:00 AM', status: 'Confirmed' },
      { id: 2, patient: 'Michael Chen', doctor: 'Dr. Patel', time: '10:30 AM', status: 'Pending' },
    ],
    loading: false,
    error: null,
  }),

  actions: {
    async fetchAppointments() {
      this.loading = true
      try {
        return this.list
      } finally {
        this.loading = false
      }
    },

    addAppointment(appointment) {
      this.list.unshift({ id: Date.now(), ...appointment })
    },
  },
})

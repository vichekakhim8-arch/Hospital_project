<template>
  <div class="BookAppointment page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Book an Appointment</h1>
        <p class="page-subtitle">Schedule a consultation with one of our specialists.</p>
      </div>
    </div>

    <div v-if="!authStore.isAuthenticated" class="card auth-panel">
      <div class="auth-panel-icon"><i class="bi bi-lock" aria-hidden="true"></i></div>
      <h2>Login required</h2>
      <p>
        You need to sign in to your account before booking an appointment. Don't have an account yet?
        Register in under a minute.
      </p>
      <div class="auth-panel-actions">
        <RouterLink to="/login?redirect=/book-appointment" class="btn btn-primary">
          <i class="bi bi-box-arrow-in-right" aria-hidden="true"></i> Sign In
        </RouterLink>
        <RouterLink to="/register?redirect=/book-appointment" class="btn btn-outline">
          Create an Account
        </RouterLink>
      </div>
    </div>

    <template v-else>
      <div class="booking-layout">
        <form class="card booking-form" novalidate>
          <div class="step">
            <div class="step-head">
              <span class="step-num">1</span>
              <h3>Select Department</h3>
            </div>
            <select v-model="selectedDepartment" class="form-select" aria-label="Select department">
              <option value="">Choose a department…</option>
              <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
            </select>
          </div>

          <div class="step">
            <div class="step-head">
              <span class="step-num">2</span>
              <h3>Select Doctor</h3>
            </div>
            <select
              v-model="selectedDoctor"
              class="form-select"
              aria-label="Select doctor"
              :disabled="!selectedDepartment"
            >
              <option value="">
                {{ selectedDepartment ? 'Choose a doctor…' : 'Select a department first' }}
              </option>
              <option v-for="doc in doctors" :key="doc.id" :value="doc.id">
                {{ doc.name }} — {{ doc.specialization || 'General' }}
              </option>
            </select>
            <div v-if="selectedDepartment && !doctors.length && !loadingDoctors" class="step-hint">
              <i class="bi bi-info-circle" aria-hidden="true"></i>
              No doctors available in this department.
            </div>
          </div>

          <div class="step">
            <div class="step-head">
              <span class="step-num">3</span>
              <h3>Pick Date & Time</h3>
            </div>
            <div class="date-time-row">
              <div class="form-group" style="flex: 1">
                <label class="form-label" for="appointment-date">Date</label>
                <input
                  id="appointment-date"
                  v-model="appointmentDate"
                  type="date"
                  class="form-control"
                  :min="today"
                  :disabled="!selectedDoctor"
                />
              </div>
            </div>

            <div v-if="loadingSlots" class="loading-panel">
              <AppLoader text="Checking available slots..." />
            </div>
            <template v-else>
              <label class="form-label" v-if="selectedDoctor && appointmentDate">Available Times</label>
              <div v-if="slots.length" class="slots-grid">
                <button
                  v-for="slot in slots"
                  :key="slot"
                  type="button"
                  class="slot-btn"
                  :class="{ selected: selectedTime === slot }"
                  @click="selectedTime = slot"
                >
                  {{ slot }}
                </button>
              </div>
              <div
                v-else-if="selectedDoctor && appointmentDate"
                class="step-hint"
              >
                <i class="bi bi-calendar-x" aria-hidden="true"></i>
                No slots available on this date.
              </div>
            </template>
          </div>

          <div class="step">
            <div class="step-head">
              <span class="step-num">4</span>
              <h3>Reason for Visit <span class="optional">(optional)</span></h3>
            </div>
            <textarea
              v-model="reason"
              class="form-control"
              rows="3"
              placeholder="Briefly describe your symptoms or reason for the visit…"
            ></textarea>
          </div>

          <div class="step submit-step">
            <button type="button" class="btn btn-primary btn-block" :disabled="submitting" @click="submit">
              <span v-if="submitting" class="btn-spinner" aria-hidden="true"></span>
              <template v-else><i class="bi bi-calendar-check" aria-hidden="true"></i> Confirm Appointment</template>
            </button>
          </div>
        </form>

        <aside class="card summary-card">
          <h3><i class="bi bi-clipboard-check" aria-hidden="true"></i> Booking Summary</h3>
          <div class="summary-row">
            <span>Department</span>
            <strong>{{ selectedDepartmentName || '—' }}</strong>
          </div>
          <div class="summary-row">
            <span>Doctor</span>
            <strong>{{ selectedDoctorName || '—' }}</strong>
          </div>
          <div class="summary-row">
            <span>Date</span>
            <strong>{{ appointmentDate || '—' }}</strong>
          </div>
          <div class="summary-row">
            <span>Time</span>
            <strong>{{ selectedTime || '—' }}</strong>
          </div>
          <p class="summary-note">
            <i class="bi bi-shield-check" aria-hidden="true"></i>
            Your booking is confirmed instantly. You can manage or cancel it from your dashboard.
          </p>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { usePublicStore } from '../../stores/publicStore'
import { useAppointmentStore } from '../../stores/appointmentStore'
import AppLoader from '../../components/common/AppLoader.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const publicStore = usePublicStore()
const appointmentStore = useAppointmentStore()
const toast = useToast()

const departments = ref([])
const doctors = ref([])
const selectedDepartment = ref('')
const selectedDoctor = ref('')
const appointmentDate = ref('')
const selectedTime = ref('')
const slots = ref([])
const reason = ref('')
const loadingDoctors = ref(false)
const loadingSlots = ref(false)
const submitting = ref(false)

let prefilling = false

const today = new Date().toISOString().slice(0, 10)

const selectedDepartmentName = computed(() => {
  const dept = departments.value.find((d) => String(d.id) === String(selectedDepartment.value))
  return dept ? dept.name : ''
})

const selectedDoctorName = computed(() => {
  const doc = doctors.value.find((d) => String(d.id) === String(selectedDoctor.value))
  return doc ? doc.name : ''
})

const loadDepartments = async () => {
  try {
    departments.value = await publicStore.fetchDepartments()
  } catch (e) {
    toast.error(e.message)
  }
}

const loadDoctors = async () => {
  if (!selectedDepartment.value) {
    doctors.value = []
    return
  }
  loadingDoctors.value = true
  try {
    doctors.value = await appointmentStore.fetchDoctorsByDepartment(selectedDepartment.value)
  } catch (e) {
    toast.error(e.message)
    doctors.value = []
  } finally {
    loadingDoctors.value = false
  }
}

watch(selectedDepartment, () => {
  if (prefilling) return
  selectedDoctor.value = ''
  slots.value = []
  selectedTime.value = ''
  loadDoctors()
})

watch(selectedDoctor, () => {
  slots.value = []
  selectedTime.value = ''
})

watch([selectedDoctor, appointmentDate], async ([doc, date]) => {
  slots.value = []
  selectedTime.value = ''
  if (!doc || !date) return
  loadingSlots.value = true
  try {
    slots.value = await appointmentStore.fetchAvailableSlots(doc, date)
  } catch (e) {
    toast.error(e.message)
  } finally {
    loadingSlots.value = false
  }
})

const submit = async () => {
  if (!selectedDoctor.value || !appointmentDate.value || !selectedTime.value) {
    toast.error('Please select a doctor, date and time to continue')
    return
  }
  submitting.value = true
  try {
    const payload = {
      doctor_id: Number(selectedDoctor.value),
      appointment_date: appointmentDate.value,
      appointment_time: selectedTime.value,
      reason: reason.value || undefined,
    }
    if (authStore.user?.patient_id) {
      payload.patient_id = authStore.user.patient_id
    }
    const appt = await appointmentStore.addAppointment(payload)
    toast.success('Appointment booked successfully!')
    router.push({ path: '/appointment-success', query: { id: appt.id } })
  } catch (e) {
    toast.error(e.message)
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  await loadDepartments()

  const doctorId = route.query.doctor_id
  if (doctorId && authStore.isAuthenticated) {
    try {
      const doc = await publicStore.fetchDoctor(doctorId)
      if (doc?.department?.id) {
        prefilling = true
        selectedDepartment.value = String(doc.department.id)
        await loadDoctors()
        prefilling = false
      }
      selectedDoctor.value = String(doc.id)
    } catch (e) {
      toast.error(e.message)
    }
  }
})
</script>

<style scoped>
.page-container {
  max-width: 1080px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.auth-panel {
  max-width: 520px;
  margin: 2rem auto;
  padding: 2.5rem;
  text-align: center;
}

.auth-panel-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 1rem;
  border-radius: 18px;
  background: var(--warning-soft);
  color: var(--warning-dark);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
}

.auth-panel h2 {
  margin-bottom: 0.5rem;
}

.auth-panel p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin-bottom: 1.5rem;
}

.auth-panel-actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.booking-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 1.5rem;
  align-items: start;
}

@media (max-width: 900px) {
  .booking-layout {
    grid-template-columns: 1fr;
  }
}

.booking-form {
  padding: 2rem;
}

.step {
  padding: 1.25rem 0;
  border-bottom: 1px solid var(--border);
}

.step:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.step-head {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.step-num {
  width: 30px;
  height: 30px;
  min-width: 30px;
  border-radius: 50%;
  background: var(--primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 700;
}

.step-head h3 {
  font-size: 1.05rem;
}

.optional {
  color: var(--text-muted);
  font-weight: 500;
  font-size: 0.8rem;
}

.date-time-row {
  display: flex;
  gap: 1rem;
}

.date-time-row .form-group {
  margin-bottom: 0;
}

.slots-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.slot-btn {
  padding: 0.5rem 1rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text-strong);
  font-size: 0.85rem;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--transition);
}

.slot-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-soft);
}

.slot-btn.selected {
  background: var(--primary);
  border-color: var(--primary);
  color: #fff;
  box-shadow: 0 3px 8px rgba(37, 99, 235, 0.3);
}

.step-hint {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  margin-top: 0.6rem;
  font-size: 0.83rem;
  color: var(--text-muted);
}

.loading-panel {
  padding: 1rem;
}

.submit-step {
  padding-top: 1.5rem;
}

.summary-card {
  padding: 1.5rem;
  position: sticky;
  top: 1rem;
}

.summary-card h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.05rem;
  margin-bottom: 1rem;
}

.summary-card h3 i {
  color: var(--primary);
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem 0;
  border-bottom: 1px dashed var(--border);
  font-size: 0.85rem;
}

.summary-row span {
  color: var(--text-secondary);
}

.summary-row strong {
  color: var(--text-strong);
  text-align: right;
}

.summary-note {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  font-size: 0.8rem;
  color: var(--text-muted);
  margin: 1rem 0 0;
  line-height: 1.5;
}

.summary-note i {
  color: var(--success-dark);
  margin-top: 2px;
}
</style>
<template>
  <div class="page">
    <PageHeader title="Book Appointment" subtitle="Schedule a new consultation with a doctor." />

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
          <div v-if="loadingDoctors" class="step-hint">
            <AppLoader size="sm" text="Loading doctors…" />
          </div>
          <div v-else-if="selectedDepartment && !doctors.length" class="step-hint">
            <i class="bi bi-info-circle" aria-hidden="true"></i>
            No doctors available in this department.
          </div>
        </div>

        <div class="step">
          <div class="step-head">
            <span class="step-num">3</span>
            <h3>Pick Date &amp; Time</h3>
          </div>
          <div class="form-group">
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

          <label v-if="selectedDoctor && appointmentDate" class="form-label">Available Times</label>
          <div v-if="loadingSlots" class="loading-panel">
            <AppLoader text="Checking available slots…" />
          </div>
          <template v-else-if="selectedDoctor && appointmentDate">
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
            <EmptyState v-else icon="bi bi-calendar-x" title="No slots available" message="There are no available time slots for this doctor on this date. Try another day." />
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
          Your booking is confirmed instantly. You can manage or cancel it from your appointments page.
        </p>
      </aside>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { usePublicStore } from '../../stores/publicStore'
import { useAppointmentStore } from '../../stores/appointmentStore'
import PageHeader from '../../components/common/PageHeader.vue'
import AppLoader from '../../components/common/AppLoader.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const router = useRouter()
const toast = useToast()
const publicStore = usePublicStore()
const appointmentStore = useAppointmentStore()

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
  } catch (error) {
    toast.error(error.message)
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
  } catch (error) {
    toast.error(error.message)
    doctors.value = []
  } finally {
    loadingDoctors.value = false
  }
}

watch(selectedDepartment, () => {
  selectedDoctor.value = ''
  appointmentDate.value = ''
  slots.value = []
  selectedTime.value = ''
  loadDoctors()
})

watch(selectedDoctor, () => {
  appointmentDate.value = ''
  slots.value = []
  selectedTime.value = ''
})

watch([selectedDoctor, appointmentDate], async ([doctorId, date]) => {
  slots.value = []
  selectedTime.value = ''
  if (!doctorId || !date) return
  loadingSlots.value = true
  try {
    slots.value = await appointmentStore.fetchAvailableSlots(doctorId, date)
  } catch (error) {
    toast.error(error.message)
    slots.value = []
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
    await appointmentStore.addAppointment({
      doctor_id: Number(selectedDoctor.value),
      appointment_date: appointmentDate.value,
      appointment_time: selectedTime.value,
      reason: reason.value || undefined,
    })
    toast.success('Appointment booked successfully!')
    router.push('/patient/appointments')
  } catch (error) {
    toast.error(error.message)
  } finally {
    submitting.value = false
  }
}

onMounted(loadDepartments)
</script>

<style scoped>
.booking-layout {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 1.25rem;
  align-items: start;
}

@media (max-width: 900px) {
  .booking-layout {
    grid-template-columns: 1fr;
  }
}

.booking-form {
  padding: 1.25rem 1.5rem;
}

.step {
  padding: 1.1rem 0;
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
  margin-bottom: 0.9rem;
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
  padding: 0.5rem 0;
}

.submit-step {
  padding-top: 1.25rem;
}

.summary-card {
  padding: 1.25rem 1.5rem;
  position: sticky;
  top: 1rem;
}

.summary-card h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 1.05rem;
  margin-bottom: 0.5rem;
}

.summary-card h3 i {
  color: var(--primary);
}

.summary-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.65rem 0;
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
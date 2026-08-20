<template>
  <div class="DoctorSchedule page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Doctor Schedule</h1>
        <p class="page-subtitle">Check a doctor's working hours before you visit.</p>
      </div>
    </div>

    <div class="card select-card">
      <label for="doctor-select" class="form-label">
        <i class="bi bi-person-badge" aria-hidden="true"></i> Select a doctor
      </label>
      <select id="doctor-select" v-model="selectedDoctor" class="form-select">
        <option value="">Choose a doctor…</option>
        <option v-for="doc in doctors" :key="doc.id" :value="doc.id">{{ doc.name }} — {{ doc.specialization }}</option>
      </select>
    </div>

    <div v-if="loading" class="card loading-panel">
      <AppLoader text="Loading schedule..." />
    </div>

    <section v-else-if="schedules.length" class="card schedule-card">
      <div class="card-head">
        <h3><i class="bi bi-calendar-week" aria-hidden="true"></i> Weekly Schedule</h3>
        <span class="badge badge-primary">{{ selectedDoctorName }}</span>
      </div>
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>Day</th>
              <th>Start Time</th>
              <th>End Time</th>
              <th>Max Patients</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="slot in schedules" :key="slot.id">
              <td class="strong">{{ weekdayName(slot.day_of_week) }}</td>
              <td>{{ slot.start_time }}</td>
              <td>{{ slot.end_time }}</td>
              <td>{{ slot.max_patients }}</td>
              <td>
                <span
                  :class="slot.status === 'active' ? 'badge badge-success' : 'badge badge-muted'"
                >
                  <i
                    :class="slot.status === 'active' ? 'bi bi-check-circle' : 'bi bi-slash-circle'"
                    aria-hidden="true"
                  ></i>
                  {{ slot.status === 'active' ? 'Available' : 'Unavailable' }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="schedule-actions" v-if="selectedDoctor">
        <RouterLink
          :to="{ path: '/book-appointment', query: { doctor_id: selectedDoctor } }"
          class="btn btn-primary"
        >
          <i class="bi bi-calendar-plus" aria-hidden="true"></i> Book with this doctor
        </RouterLink>
      </div>
    </section>

    <div v-else-if="selectedDoctor" class="card empty-state">
      <i class="bi bi-calendar-x" aria-hidden="true"></i>
      <h4>No schedule published</h4>
      <p>This doctor has not published their working hours yet.</p>
    </div>

    <div v-else class="card empty-state">
      <i class="bi bi-calendar-week" aria-hidden="true"></i>
      <h4>Select a doctor</h4>
      <p>Choose a doctor above to view their weekly schedule.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const publicStore = usePublicStore()
const toast = useToast()

const { doctors, loading } = storeToRefs(publicStore)

const selectedDoctor = ref('')
const schedules = ref([])

const selectedDoctorName = computed(() => {
  const doc = doctors.value.find((d) => String(d.id) === String(selectedDoctor.value))
  return doc ? doc.name : 'Selected Doctor'
})

const weekdayName = (day) => WEEKDAYS[Number(day)] || day

const loadDoctors = async () => {
  try {
    await publicStore.fetchDoctors({ per_page: 100 })
  } catch (e) {
    toast.error(e.message)
  }
}

const loadSchedule = async (id) => {
  schedules.value = []
  if (!id) return
  try {
    const doc = await publicStore.fetchDoctor(id)
    schedules.value = doc?.schedules || []
  } catch (e) {
    toast.error(e.message)
  }
}

watch(selectedDoctor, (id) => loadSchedule(id))

onMounted(loadDoctors)
</script>

<style scoped>
.page-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.select-card {
  padding: 1.5rem;
  margin-bottom: 1.5rem;
}

.select-card .form-label {
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.select-card .form-label i {
  color: var(--primary);
}

.loading-panel {
  padding: 1.5rem;
}

.schedule-card {
  overflow: hidden;
}

.schedule-card .card-head h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.schedule-card .card-head i {
  color: var(--primary);
}

.schedule-actions {
  padding: 1.25rem;
  border-top: 1px solid var(--border);
  background: var(--surface-2);
}
</style>
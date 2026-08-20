<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="scrollToSchedule">
          <i class="bi bi-calendar3" aria-hidden="true"></i>
          My Schedule
        </button>
      </template>
    </DashboardHeader>

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="doctor-dashboard-view"
    />

    <DraggableStatGrid
      :cards="metricCards"
      storage-key="doctor-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
    />

    <div class="card card-pad status-strip">
      <span class="strip-label">Appointments by status</span>
      <span v-for="(count, key) in statusCounts" :key="key" class="badge" :class="statusClass(key)">
        <i :class="statusIcon(key)" aria-hidden="true"></i>
        {{ key }}: {{ count }}
      </span>
    </div>

    <div class="card">
      <div class="card-head">
        <h3 class="card-title"><i class="bi bi-calendar-week" aria-hidden="true"></i> Upcoming Appointments</h3>
      </div>
      <LoadingState v-if="loading" text="Loading dashboard…" :rows="3" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Patient</th><th>Date</th><th>Time</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="a in upcoming" :key="a.id">
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ getInitials(a.patient?.name) }}</div>
                  <div class="name">
                    {{ a.patient?.name }}
                    <span v-if="a.patient?.phone" class="muted">· {{ a.patient.phone }}</span>
                  </div>
                </div>
              </td>
              <td data-label="Date">{{ formatDate(a.appointment_date) }}</td>
              <td data-label="Time"><span class="muted">{{ fmtTime(a.appointment_time) }}</span></td>
              <td data-label="Status"><span class="badge" :class="statusClass(a.status)">{{ a.status }}</span></td>
            </tr>
            <tr v-if="!upcoming.length">
              <td colspan="4">
                <EmptyState icon="bi bi-calendar-x" title="No upcoming appointments" message="You have no upcoming appointments scheduled." />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <div ref="scheduleSection" class="card">
      <div class="card-head">
        <h3 class="card-title"><i class="bi bi-calendar3" aria-hidden="true"></i> Weekly Schedule</h3>
        <div class="card-head-actions">
          <button class="btn btn-outline btn-sm" type="button" @click="openScheduleForm(null)">
            <i class="bi bi-plus-lg" aria-hidden="true"></i> Add Schedule
          </button>
        </div>
      </div>
      <LoadingState v-if="loading" text="Loading schedule…" :rows="4" />
      <div v-else class="table-wrap">
        <table class="data-table">
          <thead><tr><th>Day</th><th>Time</th><th>Max Patients</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
          <tbody>
            <tr v-for="row in scheduleRows" :key="row.day">
              <td data-label="Day"><span class="strong">{{ row.name }}</span></td>
              <td data-label="Time">
                <span v-if="row.schedule">{{ fmtTime(row.schedule.start_time) }} – {{ fmtTime(row.schedule.end_time) }}</span>
                <span v-else class="muted">Not set</span>
              </td>
              <td data-label="Max Patients">{{ row.schedule?.max_patients ?? '—' }}</td>
              <td data-label="Status">
                <span v-if="row.schedule" class="badge" :class="row.schedule.status === 'unavailable' ? 'badge-muted' : 'badge-success'">{{ row.schedule.status }}</span>
                <span v-else class="badge badge-muted">unset</span>
              </td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-pencil" label="Edit schedule" @click="openScheduleForm(row)" />
                  <IconButton v-if="row.schedule" icon="bi bi-trash" label="Remove schedule" tone="danger" @click="openScheduleDelete(row)" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-model="showScheduleForm" :title="scheduleForm.id ? 'Edit Schedule' : 'Add Schedule'">
      <form @submit.prevent="saveSchedule" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="s-day">Day of week</label>
            <select id="s-day" class="form-control form-select" v-model="scheduleForm.day_of_week">
              <option v-for="(day, i) in WEEKDAYS" :key="i" :value="i">{{ day }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="s-status">Status</label>
            <select id="s-status" class="form-control form-select" v-model="scheduleForm.status">
              <option value="available">Available</option>
              <option value="unavailable">Unavailable</option>
            </select>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="s-start">Start time</label>
            <input id="s-start" class="form-control" type="time" v-model="scheduleForm.start_time" />
          </div>
          <div class="form-group">
            <label class="form-label" for="s-end">End time</label>
            <input id="s-end" class="form-control" type="time" v-model="scheduleForm.end_time" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="s-max">Max patients</label>
          <input id="s-max" class="form-control" type="number" min="1" max="200" v-model.number="scheduleForm.max_patients" />
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showScheduleForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveSchedule" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Schedule
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showScheduleDelete"
      title="Remove schedule?"
      :message="`This will remove the ${deleteDay} schedule.`"
      confirm-text="Remove"
      @confirm="confirmScheduleDelete"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { useDoctorStore } from '../../stores/doctorStore'
import { getGreeting, getTodayLabel, formatDate, getInitials } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import IconButton from '../../components/common/IconButton.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const toast = useToast()
const auth = useAuthStore()
const doctorStore = useDoctorStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Your clinical overview — ${getTodayLabel()}`)
const selectedRange = ref('This Week')
const loading = ref(false)

const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const metricCards = computed(() => {
  const d = doctorStore.dashboard || {}
  return [
    { id: 'appointments-today', label: 'Appointments Today', value: d.today_appointments ?? 0, icon: 'bi bi-calendar-check', color: 'var(--primary)', group: 'Appointments' },
    { id: 'pending-appointments', label: 'Pending Appointments', value: d.pending_appointments ?? 0, icon: 'bi bi-hourglass-split', color: 'var(--warning)', group: 'Appointments' },
    { id: 'completed-appointments', label: 'Completed Appointments', value: d.completed_appointments ?? 0, icon: 'bi bi-check2-circle', color: 'var(--success)', group: 'Appointments' },
    { id: 'total-patients', label: 'Total Patients', value: d.total_patients ?? 0, icon: 'bi bi-people-fill', color: 'var(--purple)', group: 'Patients' },
  ]
})

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])

const upcoming = computed(() => doctorStore.dashboard?.upcoming_appointments || [])
const statusCounts = computed(() => doctorStore.dashboard?.appointments_by_status || {})

const statusClass = (s) => ({ pending: 'badge-warning', confirmed: 'badge-success', completed: 'badge-info', cancelled: 'badge-danger' }[s] || 'badge-muted')
const statusIcon = (s) => ({ pending: 'bi bi-hourglass-split', confirmed: 'bi bi-check-circle', completed: 'bi bi-check2-circle', cancelled: 'bi bi-x-circle' }[s] || 'bi bi-circle')

const fmtTime = (t) => (t ? String(t).slice(0, 5) : '—')

async function load() {
  loading.value = true
  try {
    await Promise.all([doctorStore.fetchDashboard(), doctorStore.fetchSchedules()])
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
}

const scheduleSection = ref(null)
const scrollToSchedule = () => scheduleSection.value?.scrollIntoView({ behavior: 'smooth' })

const schedules = computed(() => doctorStore.schedules || [])
const scheduleForDay = (day) => schedules.value.find((s) => s.day_of_week === day)
const scheduleRows = computed(() => WEEKDAYS.map((name, day) => ({ day, name, schedule: scheduleForDay(day) })))

const showScheduleForm = ref(false)
const saving = ref(false)
const scheduleForm = ref(blankSchedule())

function blankSchedule() {
  return { id: null, day_of_week: 0, start_time: '09:00', end_time: '17:00', max_patients: 10, status: 'available' }
}

function openScheduleForm(row) {
  const existing = row?.schedule || scheduleForDay(row?.day)
  scheduleForm.value = existing
    ? {
        id: existing.id,
        day_of_week: existing.day_of_week,
        start_time: existing.start_time,
        end_time: existing.end_time,
        max_patients: existing.max_patients,
        status: existing.status,
      }
    : { ...blankSchedule(), day_of_week: row?.day ?? 0 }
  showScheduleForm.value = true
}

async function saveSchedule() {
  if (saving.value) return
  if (!scheduleForm.value.start_time || !scheduleForm.value.end_time) {
    toast.warning('Start and end times are required')
    return
  }
  if (scheduleForm.value.end_time <= scheduleForm.value.start_time) {
    toast.warning('End time must be after start time')
    return
  }
  saving.value = true
  try {
    const payload = {
      day_of_week: Number(scheduleForm.value.day_of_week),
      start_time: scheduleForm.value.start_time,
      end_time: scheduleForm.value.end_time,
      max_patients: scheduleForm.value.max_patients || null,
      status: scheduleForm.value.status,
    }
    if (scheduleForm.value.id) {
      await doctorStore.editSchedule(scheduleForm.value.id, payload)
    } else {
      await doctorStore.addSchedule(payload)
    }
    toast.success('Schedule saved')
    showScheduleForm.value = false
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const showScheduleDelete = ref(false)
const deleteDay = ref('')
let deleteScheduleTarget = null

function openScheduleDelete(row) {
  deleteScheduleTarget = row.schedule
  deleteDay.value = row.name
  showScheduleDelete.value = true
}

async function confirmScheduleDelete() {
  try {
    await doctorStore.removeSchedule(deleteScheduleTarget.id)
    toast.success('Schedule removed')
    showScheduleDelete.value = false
  } catch (e) {
    toast.error(e.message)
  }
}

onMounted(load)
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.status-strip {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1.25rem;
}

.strip-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
  margin-right: 0.35rem;
}
</style>
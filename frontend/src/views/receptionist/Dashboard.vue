<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <router-link to="/receptionist/patient-registration" class="btn btn-outline"><i class="bi bi-person-plus" aria-hidden="true"></i> Register Patient</router-link>
        <router-link to="/receptionist/appointments" class="btn btn-primary"><i class="bi bi-calendar-plus" aria-hidden="true"></i> New Appointment</router-link>
      </template>
    </DashboardHeader>

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="receptionist-dashboard-view"
    />

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="receptionist-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
    />

    <div class="split-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Today's schedule</h3><div class="sub">Chronological appointments</div></div>
          <router-link to="/receptionist/appointments" class="btn btn-ghost btn-sm">Manage</router-link>
        </div>
        <LoadingState v-if="loading" text="Loading schedule…" />
        <div v-else class="timeline">
          <div v-for="a in todays.slice(0,6)" :key="a.id" class="tl-row">
            <div class="tl-time">{{ a.appointment_time || '—' }}</div>
            <div class="tl-dot" :class="'d-'+a.status"></div>
            <div class="tl-body">
              <div class="tl-title">{{ a.patient?.name || '—' }}</div>
              <div class="tl-sub">{{ a.doctor?.name || '—' }} · {{ a.doctor?.department?.name || '' }}</div>
            </div>
            <span class="badge" :class="statusBadge(a.status)">{{ statusLabel(a.status) }}</span>
          </div>
          <EmptyState v-if="!todays.length" icon="bi bi-calendar-x" title="No appointments scheduled" message="Today's schedule is clear." />
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Live queue</h3><div class="sub">Current waiting list</div></div>
          <router-link to="/receptionist/queue" class="btn btn-ghost btn-sm">Open</router-link>
        </div>
        <LoadingState v-if="loading" text="Loading queue…" />
        <div v-else class="q-mini">
          <div v-for="q in queueList.slice(0,4)" :key="q.id" class="q-mini-row">
            <span class="q-token">{{ token(q.queue_number, q.id) }}</span>
            <div class="q-mini-info"><div class="strong">{{ q.patient?.name || '—' }}</div><div class="muted">{{ q.notes || 'No notes' }}</div></div>
            <span class="badge" :class="statusBadge(q.status)">{{ statusLabel(q.status) }}</span>
          </div>
          <EmptyState v-if="!queueList.length" icon="bi bi-people" title="Queue is empty" message="No patients waiting right now." />
        </div>
      </div>
    </div>

    <div class="card mt-3">
      <div class="card-head"><div><h3>Recent patients</h3><div class="sub">Newest registrations</div></div></div>
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Patient</th><th>Gender</th><th>Age</th><th>Phone</th><th>Blood</th><th>Registered</th></tr></thead>
          <tbody>
            <tr v-for="p in patients" :key="p.id">
              <td data-label="Patient"><div class="cell-user"><div class="avatar sm">{{ initials(p.name) }}</div><div class="name">{{ p.name }}</div></div></td>
              <td data-label="Gender">{{ p.gender || '—' }}</td>
              <td data-label="Age">{{ age(p.date_of_birth) }}</td>
              <td data-label="Phone"><span class="muted">{{ p.phone || '—' }}</span></td>
              <td data-label="Blood"><span class="badge badge-danger">{{ p.blood_type || '—' }}</span></td>
              <td data-label="Registered"><span class="muted">{{ formatDate(p.created_at) }}</span></td>
            </tr>
            <tr v-if="!patients.length"><td colspan="6"><EmptyState icon="bi bi-people" title="No patients yet" message="Register your first patient to get started." /></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { useQueueStore } from '../../stores/queueStore'
import { getGreeting, getTodayLabel, formatDate } from '../../utils/formatters'
import { receptionistService } from '../../services/receptionistService'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()
const auth = useAuthStore()
const queueStore = useQueueStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Front-desk overview for ${getTodayLabel()}`)

const selectedRange = ref('This Week')

const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const loading = ref(false)
const appointments = ref([])
const patients = ref([])
const totalPatients = ref(0)
const totalAppointments = ref(0)

const todayKey = new Date().toISOString().slice(0, 10)

const todays = computed(() =>
  appointments.value
    .filter((a) => a.appointment_date === todayKey)
    .slice()
    .sort((a, b) => String(a.appointment_time).localeCompare(String(b.appointment_time)))
)

const queueList = computed(() => queueStore.list.filter((q) => q.status !== 'completed' && q.status !== 'cancelled'))

const waitingToday = computed(() => todays.value.filter((a) => a.status === 'pending' || a.status === 'confirmed').length)
const completedToday = computed(() => todays.value.filter((a) => a.status === 'completed').length)
const queueWaiting = computed(() => queueStore.list.filter((q) => q.status === 'waiting' || q.status === 'called').length)
const avgWait = computed(() => {
  const w = queueStore.list.filter((q) => q.status === 'waiting')
  if (!w.length) return 0
  return Math.round(w.reduce((s, q) => s + waitMinutes(q), 0) / w.length)
})

const metricCards = computed(() => [
  { id: 'appointments-today', label: 'Appointments today', value: todays.value.length, icon: 'bi bi-calendar-check', color: 'var(--primary)', change: `${waitingToday.value} active`, group: 'Appointments' },
  { id: 'registered-patients', label: 'Registered patients', value: totalPatients.value, icon: 'bi bi-people', color: 'var(--success)', change: 'total', group: 'Patients' },
  { id: 'in-queue', label: 'In queue', value: queueWaiting.value, icon: 'bi bi-hourglass-split', color: 'var(--warning)', change: `${avgWait.value} min avg`, group: 'Queue' },
  { id: 'completed-today', label: 'Completed today', value: completedToday.value, icon: 'bi bi-clipboard-check', color: 'var(--purple)', change: 'on track', group: 'Appointments' },
])

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const load = async () => {
  loading.value = true
  try {
    const [apptsRes, patientsRes] = await Promise.all([
      receptionistService.getAppointments({ per_page: 50 }),
      receptionistService.getPatients({ per_page: 6 }),
    ])
    appointments.value = apptsRes?.data?.data ?? []
    totalAppointments.value = apptsRes?.data?.total ?? 0
    patients.value = patientsRes?.data?.data ?? []
    totalPatients.value = patientsRes?.data?.total ?? 0
    await queueStore.fetchQueues({ per_page: 50 })
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

const waitMinutes = (q) => {
  const d = new Date(q.created_at)
  if (isNaN(d)) return 0
  return Math.max(0, Math.round((Date.now() - d.getTime()) / 60000))
}

const token = (num, id) => (num ? `#${String(num).split('-').pop()}` : `#${id}`)
const statusLabel = (s) =>
  ({ pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', waiting: 'Waiting', called: 'Called', in_service: 'In Service' }[s] || s || '—')
const statusBadge = (s) =>
  ({ pending: 'badge-warning', confirmed: 'badge-info', completed: 'badge-success', cancelled: 'badge-danger', waiting: 'badge-warning', called: 'badge-primary', in_service: 'badge-purple' }[s] || 'badge-muted')

const age = (dob) => {
  if (!dob) return '—'
  const d = new Date(dob)
  if (isNaN(d)) return '—'
  return Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000))
}

const initials = (n) => (n || 'NA').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'NA'

onMounted(load)
</script>

<style scoped>
.timeline { padding: 0.5rem 1.25rem 1rem; }
.tl-row { display: grid; grid-template-columns: 56px 16px 1fr auto; align-items: center; gap: 0.75rem; padding: 0.6rem 0; border-bottom: 1px solid var(--border); }
.tl-row:last-child { border-bottom: none; }
.tl-time { font-weight: 700; color: var(--text-strong); font-size: 0.85rem; }
.tl-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--gray-300); position: relative; }
.tl-dot.d-pending { background: var(--warning); }
.tl-dot.d-confirmed { background: var(--info); }
.tl-dot.d-completed { background: var(--success); }
.tl-dot.d-cancelled { background: var(--danger); }
.tl-title { font-weight: 600; color: var(--text-strong); font-size: 0.88rem; }
.tl-sub { font-size: 0.76rem; color: var(--text-muted); }

.q-mini { padding: 0.5rem 1.25rem 1rem; display: flex; flex-direction: column; gap: 0.6rem; }
.q-mini-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 0.7rem; border-radius: 10px; background: var(--surface-2); }
.q-token { font-weight: 800; color: var(--primary); min-width: 42px; }
.q-mini-info { flex: 1; min-width: 0; font-size: 0.85rem; }

@media (max-width: 640px) {
  .tl-row { grid-template-columns: 48px 14px 1fr; }
  .tl-row .badge { grid-column: 1 / -1; justify-self: start; }
}
</style>
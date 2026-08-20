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

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchDashboard" />

    <template v-else>
      <DraggableStatGrid
        :cards="metricCards"
        storage-key="receptionist-dashboard-card-order"
      />

      <div class="split-2">
        <div class="card">
          <div class="card-head">
            <div><h3>Today's schedule</h3><div class="sub">Chronological appointments</div></div>
            <router-link to="/receptionist/appointments" class="btn btn-ghost btn-sm">Manage</router-link>
          </div>
          <div class="timeline">
            <div v-for="a in todaysAppointments.slice(0, 6)" :key="a.id" class="tl-row">
              <div class="tl-time">{{ apptTime(a) }}</div>
              <div class="tl-dot" :class="'d-' + (a.status || 'scheduled')"></div>
              <div class="tl-body">
                <div class="tl-title">{{ nameOf(a.patient) }}</div>
                <div class="tl-sub">{{ nameOf(a.doctor) }} · {{ a.department ?? a.dept ?? '—' }}</div>
              </div>
              <span class="badge" :class="statusBadge(a.status)">{{ statusLabel(a.status) }}</span>
            </div>
            <EmptyState v-if="!todaysAppointments.length" icon="bi bi-calendar-x" title="No appointments scheduled" message="Today's schedule is clear." />
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Live queue</h3><div class="sub">Current waiting list</div></div>
            <router-link to="/receptionist/queue" class="btn btn-ghost btn-sm">Open</router-link>
          </div>
          <div class="q-mini">
            <div v-for="q in queueList.slice(0, 4)" :key="q.id" class="q-mini-row">
              <span class="q-token">#{{ q.token ?? q.ticket_number ?? q.id }}</span>
              <div class="q-mini-info"><div class="strong">{{ nameOf(q.patient) }}</div><div class="muted">{{ q.reason ?? q.purpose ?? '—' }}</div></div>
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
              <tr v-for="p in recentPatients.slice(0, 5)" :key="p.id">
                <td data-label="Patient"><div class="cell-user"><div class="avatar sm">{{ initials(p.name) }}</div><div class="name">{{ p.name }}</div></div></td>
                <td data-label="Gender">{{ p.gender ?? '—' }}</td>
                <td data-label="Age">{{ p.age ?? '—' }}</td>
                <td data-label="Phone"><span class="muted">{{ p.phone ?? '—' }}</span></td>
                <td data-label="Blood"><span class="badge badge-danger">{{ p.blood ?? p.blood_type ?? '—' }}</span></td>
                <td data-label="Registered"><span class="muted">{{ p.registered ?? p.created_at ?? '—' }}</span></td>
              </tr>
              <tr v-if="!recentPatients.length"><td colspan="6"><EmptyState icon="bi bi-people" title="No patients registered" message="New registrations will appear here." /></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel, getInitials, toDateKey } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getReceptionistDashboard } from '../../services/dashboardService'

const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Front-desk overview for ${getTodayLabel()}`)

const selectedRange = ref('This Month')

const loading = ref(false)
const error = ref('')
const dash = ref({})

function toList(value) {
  const list = value?.data ?? value?.items ?? value ?? []
  return Array.isArray(list) ? list : []
}

const nameOf = (v) => {
  if (v && typeof v === 'object') return v.name ?? v.full_name ?? ''
  return v ?? '—'
}

const statusLabel = (s) =>
  ({ scheduled: 'Scheduled', waiting: 'Waiting', 'checked-in': 'Checked in', 'in-consultation': 'In consultation', completed: 'Completed', cancelled: 'Cancelled', pending: 'Pending', confirmed: 'Confirmed' }[s] || s || '—')

const statusBadge = (s) =>
  ({ scheduled: 'badge-info', waiting: 'badge-warning', 'checked-in': 'badge-primary', 'in-consultation': 'badge-purple', completed: 'badge-success', cancelled: 'badge-danger', pending: 'badge-warning', confirmed: 'badge-success' }[s] || 'badge-muted')

const apptTime = (a) => {
  const t = a.time ?? a.appointment_time
  if (t) return t
  const s = a.scheduled_at ?? a.scheduledAt
  if (s) return new Date(s).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
  return '—'
}

const todayStr = toDateKey(new Date())

const todaysAppointments = computed(() =>
  toList(dash.value?.todays_appointments ?? dash.value?.today_appointments ?? dash.value?.appointments)
    .filter((a) => (!a.date && !a.appointment_date) || toDateKey(a.date ?? a.appointment_date) === todayStr)
    .sort((a, b) => String(apptTime(a)).localeCompare(String(apptTime(b))))
)

const queueList = computed(() => toList(dash.value?.queue))
const recentPatients = computed(() => toList(dash.value?.recent_patients ?? dash.value?.patients))

const waitingCount = computed(() => todaysAppointments.value.filter((a) => ['waiting', 'checked-in'].includes(a.status)).length)
const completedToday = computed(() => todaysAppointments.value.filter((a) => a.status === 'completed').length)
const queueWaiting = computed(() => queueList.value.filter((q) => q.status === 'waiting').length)
const avgWait = computed(() => {
  const w = queueList.value.filter((q) => q.status === 'waiting')
  const waited = w.map((q) => Number(q.waited ?? q.wait_minutes ?? q.wait_time ?? 0))
  return w.length ? Math.round(waited.reduce((s, x) => s + x, 0) / w.length) : 0
})

const statValue = (keys, fallback = '—') => {
  for (const k of keys) {
    const v = dash.value?.[k]
    if (v === undefined || v === null || v === '') continue
    return Array.isArray(v) ? v.length : v
  }
  return fallback
}

const metricCards = computed(() => [
  { id: 'appointments-today', label: 'Appointments today', value: statValue(['appointments_today', 'appointmentsToday', 'total_appointments'], todaysAppointments.value.length), icon: 'bi bi-calendar-check', color: 'var(--primary)', change: `${waitingCount.value} waiting`, group: 'Appointments' },
  { id: 'registered-patients', label: 'Registered patients', value: statValue(['registered_patients', 'registeredPatients', 'total_patients'], recentPatients.value.length), icon: 'bi bi-people', color: 'var(--success)', change: 'active', group: 'Patients' },
  { id: 'in-queue', label: 'In queue', value: statValue(['in_queue', 'inQueue', 'queue_count'], queueList.value.length), icon: 'bi bi-hourglass-split', color: 'var(--warning)', change: `${avgWait.value} min avg`, trend: 'down', group: 'Queue' },
  { id: 'completed-today', label: 'Completed today', value: statValue(['completed_today', 'completedToday'], completedToday.value), icon: 'bi bi-clipboard-check', color: 'var(--teal)', change: 'on track', group: 'Appointments' },
])

const initials = (n) => getInitials(n)

async function fetchDashboard() {
  loading.value = true
  error.value = ''
  try {
    const res = await getReceptionistDashboard({ period: selectedRange.value })
    dash.value = res && typeof res === 'object' ? res : {}
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

watch(selectedRange, fetchDashboard)

onMounted(fetchDashboard)
</script>

<style scoped>
.timeline { padding: 0.5rem 1.25rem 1rem; }
.tl-row { display: grid; grid-template-columns: 56px 16px 1fr auto; align-items: center; gap: 0.75rem; padding: 0.6rem 0; border-bottom: 1px solid var(--border); }
.tl-row:last-child { border-bottom: none; }
.tl-time { font-weight: 700; color: var(--text-strong); font-size: 0.85rem; }
.tl-dot { width: 12px; height: 12px; border-radius: 50%; background: var(--gray-300); position: relative; }
.tl-dot.d-scheduled { background: var(--info); }
.tl-dot.d-waiting { background: var(--warning); }
.tl-dot.d-checked-in { background: var(--primary); }
.tl-dot.d-in-consultation { background: var(--purple); }
.tl-dot.d-completed { background: var(--success); }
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
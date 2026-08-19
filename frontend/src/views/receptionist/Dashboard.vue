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
        <div class="timeline">
          <div v-for="a in todays.slice(0,6)" :key="a.id" class="tl-row">
            <div class="tl-time">{{ a.time }}</div>
            <div class="tl-dot" :class="'d-'+a.status"></div>
            <div class="tl-body">
              <div class="tl-title">{{ a.patient }}</div>
              <div class="tl-sub">{{ a.doctor }} · {{ a.dept }}</div>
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
        <div class="q-mini">
          <div v-for="q in reception.queue.slice(0,4)" :key="q.id" class="q-mini-row">
            <span class="q-token">#{{ q.token }}</span>
            <div class="q-mini-info"><div class="strong">{{ q.patient }}</div><div class="muted">{{ q.reason }}</div></div>
            <span class="badge" :class="statusBadge(q.status)">{{ statusLabel(q.status) }}</span>
          </div>
          <EmptyState v-if="!reception.queue.length" icon="bi bi-people" title="Queue is empty" message="No patients waiting right now." />
        </div>
      </div>
    </div>

    <div class="card mt-3">
      <div class="card-head"><div><h3>Recent patients</h3><div class="sub">Newest registrations</div></div></div>
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Patient</th><th>Gender</th><th>Age</th><th>Phone</th><th>Blood</th><th>Registered</th></tr></thead>
          <tbody>
            <tr v-for="p in reception.patients.slice(0,5)" :key="p.id">
              <td data-label="Patient"><div class="cell-user"><div class="avatar sm">{{ initials(p.name) }}</div><div class="name">{{ p.name }}</div></div></td>
              <td data-label="Gender">{{ p.gender }}</td>
              <td data-label="Age">{{ p.age }}</td>
              <td data-label="Phone"><span class="muted">{{ p.phone }}</span></td>
              <td data-label="Blood"><span class="badge badge-danger">{{ p.blood }}</span></td>
              <td data-label="Registered"><span class="muted">{{ p.registered }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { reception, today, statusBadge, statusLabel } from './data.js'

const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Front-desk overview for ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const todays = computed(() => reception.appointments.filter((a) => a.date === today()).sort((a, b) => a.time.localeCompare(b.time)))
const waiting = computed(() => todays.value.filter((a) => a.status === 'waiting' || a.status === 'checked-in').length)
const completedToday = computed(() => todays.value.filter((a) => a.status === 'completed').length)
const queueWaiting = computed(() => reception.queue.filter((q) => q.status === 'waiting').length)
const avgWait = computed(() => {
  const w = reception.queue.filter((q) => q.status === 'waiting')
  return w.length ? Math.round(w.reduce((s, q) => s + q.waited, 0) / w.length) : 0
})
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

const metricCards = computed(() => [
  { id: 'appointments-today', label: 'Appointments today', value: todays.value.length, icon: 'bi bi-calendar-check', color: 'var(--primary)', change: `${waiting.value} waiting`, group: 'Appointments' },
  { id: 'registered-patients', label: 'Registered patients', value: reception.patients.length, icon: 'bi bi-people', color: 'var(--success)', change: 'active', group: 'Patients' },
  { id: 'in-queue', label: 'In queue', value: queueWaiting.value, icon: 'bi bi-hourglass-split', color: 'var(--warning)', change: `${avgWait.value} min avg`, trend: 'down', group: 'Queue' },
  { id: 'completed-today', label: 'Completed today', value: completedToday.value, icon: 'bi bi-clipboard-check', color: 'var(--purple)', change: 'on track', group: 'Appointments' },
])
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

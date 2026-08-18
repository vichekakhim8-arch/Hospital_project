<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Reception Dashboard</h1>
        <p class="page-subtitle">Front-desk overview for {{ todayStr }}.</p>
      </div>
      <div class="page-actions">
        <router-link to="/receptionist/patient-registration" class="btn btn-outline"><i class="bi bi-person-plus"></i> Register Patient</router-link>
        <router-link to="/receptionist/appointments" class="btn btn-primary"><i class="bi bi-calendar-plus"></i> New Appointment</router-link>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--primary)"><i class="bi bi-calendar-check"></i></div>
        <div class="stat-body">
          <span class="stat-value">{{ todays.length }}</span>
          <span class="stat-label">Appointments today</span>
          <span class="stat-change up"><i class="bi bi-arrow-up-short"></i> {{ waiting }} waiting</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--success)"><i class="bi bi-people"></i></div>
        <div class="stat-body">
          <span class="stat-value">{{ reception.patients.length }}</span>
          <span class="stat-label">Registered patients</span>
          <span class="stat-change up"><i class="bi bi-person-plus"></i> active</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--warning)"><i class="bi bi-hourglass-split"></i></div>
        <div class="stat-body">
          <span class="stat-value">{{ queueWaiting }}</span>
          <span class="stat-label">In queue</span>
          <span class="stat-change down"><i class="bi bi-clock"></i> {{ avgWait }} min avg</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--purple)"><i class="bi bi-clipboard-check"></i></div>
        <div class="stat-body">
          <span class="stat-value">{{ completedToday }}</span>
          <span class="stat-label">Completed today</span>
          <span class="stat-change up"><i class="bi bi-check2-all"></i> on track</span>
        </div>
      </div>
    </div>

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
          <div v-if="!todays.length" class="empty-state"><i class="bi bi-calendar-x"></i><p>No appointments scheduled</p></div>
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
          <div v-if="!reception.queue.length" class="empty-state"><i class="bi bi-people"></i><p>Queue is empty</p></div>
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
              <td data-label="Patient"><div class="cell-user"><div class="avatar sm" style="background:var(--primary-gradient)">{{ initials(p.name) }}</div><div class="name">{{ p.name }}</div></div></td>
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
import { computed } from 'vue'
import { reception, today, statusBadge, statusLabel } from './data.js'

const todayStr = today()
const todays = computed(() => reception.appointments.filter((a) => a.date === today()).sort((a, b) => a.time.localeCompare(b.time)))
const waiting = computed(() => todays.value.filter((a) => a.status === 'waiting' || a.status === 'checked-in').length)
const completedToday = computed(() => todays.value.filter((a) => a.status === 'completed').length)
const queueWaiting = computed(() => reception.queue.filter((q) => q.status === 'waiting').length)
const avgWait = computed(() => {
  const w = reception.queue.filter((q) => q.status === 'waiting')
  return w.length ? Math.round(w.reduce((s, q) => s + q.waited, 0) / w.length) : 0
})
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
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

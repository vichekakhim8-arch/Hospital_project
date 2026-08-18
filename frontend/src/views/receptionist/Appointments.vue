<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Appointments</h1>
        <p class="page-subtitle">Schedule, check-in and manage patient visits.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openForm()"><i class="bi bi-calendar-plus"></i> New Appointment</button>
      </div>
    </div>

    <div class="stat-grid stat-compact">
      <div class="stat-card"><div class="stat-icon" style="background:var(--info)"><i class="bi bi-calendar-event"></i></div><div class="stat-body"><span class="stat-value">{{ reception.appointments.length }}</span><span class="stat-label">Total</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-hourglass-split"></i></div><div class="stat-body"><span class="stat-value">{{ count('waiting') + count('checked-in') }}</span><span class="stat-label">To process</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-person-video3"></i></div><div class="stat-body"><span class="stat-value">{{ count('in-consultation') }}</span><span class="stat-label">In consult</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-all"></i></div><div class="stat-body"><span class="stat-value">{{ count('completed') }}</span><span class="stat-label">Completed</span></div></div>
    </div>

    <div class="tabs">
      <button v-for="t in tabs" :key="t.key" class="tab" :class="{active: tab===t.key}" @click="tab=t.key">
        <i :class="t.icon"></i> {{ t.label }} <span class="tab-count">{{ count(t.key) }}</span>
      </button>
    </div>

    <div class="toolbar">
      <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" v-model="search" placeholder="Search patient or doctor..." /></div>
      <select class="form-select" v-model="dateFilter"><option value="">All dates</option><option :value="today()">Today</option><option value="upcoming">Upcoming</option></select>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>ID</th><th>Time</th><th>Patient</th><th>Doctor</th><th>Type</th><th>Status</th><th class="text-right">Action</th></tr></thead>
          <tbody>
            <tr v-for="a in filtered" :key="a.id">
              <td data-label="ID"><span class="strong">{{ a.id }}</span></td>
              <td data-label="Time"><span class="muted">{{ a.time }}</span></td>
              <td data-label="Patient">{{ a.patient }}</td>
              <td data-label="Doctor"><div class="cell-user"><div class="avatar sm" style="background:var(--primary-gradient)"><i class="bi bi-person-badge"></i></div><div class="name">{{ a.doctor }}</div></div></td>
              <td data-label="Type"><span class="muted">{{ a.type }}</span></td>
              <td data-label="Status"><span class="badge" :class="statusBadge(a.status)">{{ statusLabel(a.status) }}</span></td>
              <td data-label="Action" class="text-right">
                <div class="row-actions" style="justify-content:flex-end">
                  <button class="btn btn-ghost btn-sm" @click="advance(a)" v-if="a.status!=='completed' && a.status!=='cancelled'" title="Advance status"><i class="bi bi-arrow-right"></i></button>
                  <button class="btn btn-ghost btn-sm" @click="openForm(a)"><i class="bi bi-pencil"></i></button>
                  <button class="btn btn-ghost btn-sm" @click="remove(a)"><i class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length"><td colspan="7"><div class="empty-state"><i class="bi bi-calendar-x"></i><p>No appointments match your filters</p></div></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit appointment' : 'New appointment'">
      <form class="rec-form" @submit.prevent="save">
        <div class="form-group"><label class="form-label">Patient</label><input class="form-control" v-model="form.patient" required list="pat-list" placeholder="Patient name" /><datalist id="pat-list"><option v-for="p in reception.patients" :key="p.id" :value="p.name"></option></datalist></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Doctor</label><select class="form-control form-select" v-model="form.doctor" required><option v-for="d in reception.doctors" :key="d.id" :value="d.name">{{ d.name }} — {{ d.dept }}</option></select></div>
          <div class="form-group"><label class="form-label">Type</label><select class="form-control form-select" v-model="form.type"><option>Consultation</option><option>Follow-up</option><option>Check-up</option><option>X-Ray</option><option>Lab</option></select></div>
        </div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Date</label><input class="form-control" type="date" v-model="form.date" required /></div>
          <div class="form-group"><label class="form-label">Time</label><input class="form-control" type="time" v-model="form.time" required /></div>
        </div>
      </form>
      <div class="modal-foot">
        <button class="btn btn-outline" @click="showForm=false">Cancel</button>
        <button class="btn btn-primary" @click="save"><i class="bi bi-check2"></i> Save</button>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import AppModal from '../../components/common/AppModal.vue'
import { reception, today, statusBadge, statusLabel, addAppointment } from './data.js'

const route = useRoute()

const tab = ref('all')
const search = ref('')
const dateFilter = ref('')
const showForm = ref(false)
const editing = ref(null)
const form = ref(blank())

const tabs = [
  { key: 'all', label: 'All', icon: 'bi-collection' },
  { key: 'scheduled', label: 'Scheduled', icon: 'bi-calendar-event' },
  { key: 'waiting', label: 'Waiting', icon: 'bi-hourglass-split' },
  { key: 'in-consultation', label: 'In consult', icon: 'bi-person-video3' },
  { key: 'completed', label: 'Completed', icon: 'bi-check2-all' },
]

function blank() {
  return { patient: '', doctor: reception.doctors[0].name, type: 'Consultation', date: today(), time: '09:00' }
}
const count = (k) => (k === 'all' ? reception.appointments.length : reception.appointments.filter((a) => a.status === k).length)

const filtered = computed(() =>
  reception.appointments
    .filter(
      (a) =>
        (tab.value === 'all' || a.status === tab.value) &&
        (!search.value || (a.patient + a.doctor).toLowerCase().includes(search.value.toLowerCase())) &&
        (!dateFilter.value || (dateFilter.value === 'upcoming' ? a.date > today() : a.date === dateFilter.value))
    )
    .slice()
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
)

function openForm(a) {
  editing.value = a ? a.id : null
  form.value = a ? { patient: a.patient, doctor: a.doctor, type: a.type, date: a.date, time: a.time } : blank()
  showForm.value = true
}
function save() {
  if (editing.value) {
    const i = reception.appointments.findIndex((x) => x.id === editing.value)
    if (i > -1) reception.appointments[i] = { ...reception.appointments[i], ...form.value }
  } else {
    addAppointment(form.value)
  }
  showForm.value = false
}
function advance(a) {
  const order = ['scheduled', 'checked-in', 'in-consultation', 'completed']
  const i = order.indexOf(a.status)
  if (i > -1 && i < order.length - 1) a.status = order[i + 1]
}
function remove(a) {
  if (confirm(`Cancel appointment ${a.id}?`)) {
    const i = reception.appointments.findIndex((x) => x.id === a.id)
    if (i > -1) reception.appointments[i].status = 'cancelled'
  }
}

onMounted(() => {
  if (route.query.patient) {
    editing.value = null
    form.value = blank()
    form.value.patient = route.query.patient
    showForm.value = true
  }
})
</script>

<style scoped>
.stat-compact .stat-card { padding: 1rem 1.25rem; }
.tab-count { background: var(--gray-100); color: var(--text-muted); font-size: 0.68rem; padding: 0.1rem 0.45rem; border-radius: 50px; margin-left: 0.2rem; }
.rec-form .form-group { margin-bottom: 0.9rem; }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Appointments</h1>
        <p class="page-subtitle">Scheduled consultations and visits.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary"><i class="bi bi-calendar-plus"></i> New Appointment</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-calendar-check"></i></div><div class="stat-body"><span class="stat-value">18</span><span class="stat-label">Today</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-circle"></i></div><div class="stat-body"><span class="stat-value">9</span><span class="stat-label">Completed</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-hourglass-split"></i></div><div class="stat-body"><span class="stat-value">5</span><span class="stat-label">Pending</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--danger)"><i class="bi bi-x-circle"></i></div><div class="stat-body"><span class="stat-value">2</span><span class="stat-label">Cancelled</span></div></div>
    </div>

    <div class="toolbar">
      <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" type="search" placeholder="Search appointments..." v-model="search" /></div>
      <select class="form-select" v-model="filter"><option value="">All Status</option><option>Confirmed</option><option>Pending</option><option>Completed</option><option>Cancelled</option></select>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Dept</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
          <tbody>
            <tr v-for="a in filtered" :key="a.id">
              <td data-label="Patient"><div class="cell-user"><div class="avatar sm">{{ ini(a.patient) }}</div><div class="name">{{ a.patient }}</div></div></td>
              <td data-label="Doctor">{{ a.doctor }}</td>
              <td data-label="Date & Time"><span class="muted">{{ a.date }} · {{ a.time }}</span></td>
              <td data-label="Dept">{{ a.dept }}</td>
              <td data-label="Status"><span class="badge" :class="cls(a.status)">{{ a.status }}</span></td>
              <td data-label="Actions"><div class="row-actions" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm"><i class="bi bi-eye"></i></button><button class="btn btn-ghost btn-sm"><i class="bi bi-pencil"></i></button></div></td>
            </tr>
            <tr v-if="filtered.length === 0"><td colspan="6"><div class="empty-state"><i class="bi bi-calendar-x"></i><h4>No appointments</h4></div></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
const search = ref(''); const filter = ref('')
const appts = ref([
  { id:1, patient:'Sarah Johnson', doctor:'Dr. John Doe', date:'Aug 18', time:'09:30', dept:'Cardiology', status:'Confirmed' },
  { id:2, patient:'Michael Chen', doctor:'Dr. Maria Garcia', date:'Aug 18', time:'10:00', dept:'Neurology', status:'Pending' },
  { id:3, patient:'Emily Davis', doctor:'Dr. Lucy Smith', date:'Aug 18', time:'11:15', dept:'Pediatrics', status:'Completed' },
  { id:4, patient:'Robert Wilson', doctor:'Dr. Ahmed Khan', date:'Aug 18', time:'13:00', dept:'Orthopedics', status:'Cancelled' },
  { id:5, patient:'Amanda Lee', doctor:'Dr. Lucy Smith', date:'Aug 19', time:'09:00', dept:'Pediatrics', status:'Confirmed' },
  { id:6, patient:'David Brown', doctor:'Dr. Nina Patel', date:'Aug 19', time:'14:30', dept:'Oncology', status:'Pending' },
])
const filtered = computed(() => appts.value.filter(a => (!search.value || a.patient.toLowerCase().includes(search.value.toLowerCase())) && (!filter.value || a.status === filter.value)))
const cls = (s) => ({ Confirmed:'badge-success', Pending:'badge-warning', Completed:'badge-info', Cancelled:'badge-danger' }[s] || 'badge-muted')
const ini = (n) => n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()
</script>

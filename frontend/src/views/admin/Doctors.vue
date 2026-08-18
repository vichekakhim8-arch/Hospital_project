<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Doctors</h1>
        <p class="page-subtitle">Manage physicians, specialties and availability.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-funnel"></i> Filter</button>
        <button class="btn btn-primary"><i class="bi bi-person-plus"></i> Add Doctor</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--primary)"><i class="bi bi-person-badge"></i></div>
        <div class="stat-body"><span class="stat-value">48</span><span class="stat-label">Total Doctors</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--success)"><i class="bi bi-patch-check"></i></div>
        <div class="stat-body"><span class="stat-value">42</span><span class="stat-label">On Duty</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--warning)"><i class="bi bi-pause-circle"></i></div>
        <div class="stat-body"><span class="stat-value">4</span><span class="stat-label">On Leave</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--purple)"><i class="bi bi-star"></i></div>
        <div class="stat-body"><span class="stat-value">4.8</span><span class="stat-label">Avg. Rating</span></div>
      </div>
    </div>

    <div class="toolbar">
      <div class="search-bar">
        <i class="bi bi-search"></i>
        <input class="form-control" type="search" placeholder="Search doctors..." v-model="search" />
      </div>
      <select class="form-select" v-model="filterStatus">
        <option value="">All Status</option>
        <option value="On Duty">On Duty</option>
        <option value="On Leave">On Leave</option>
        <option value="Offline">Offline</option>
      </select>
      <select class="form-select" v-model="filterDept">
        <option value="">All Departments</option>
        <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
      </select>
    </div>

    <div class="grid grid-3">
      <div class="card card-hover card-pad" v-for="d in filtered" :key="d.id">
        <div class="flex items-center gap-3" style="margin-bottom:1rem">
          <div class="avatar lg ring">{{ initials(d.name) }}</div>
          <div style="min-width:0">
            <div class="strong" style="font-size:1rem">{{ d.name }}</div>
            <div class="muted" style="font-size:0.8rem">{{ d.specialty }}</div>
          </div>
        </div>

        <div class="flex items-center justify-between" style="margin-bottom:0.75rem">
          <span class="badge" :class="statusClass(d.status)"><i class="bi" :class="statusIcon(d.status)"></i> {{ d.status }}</span>
          <span class="muted" style="font-size:0.8rem"><i class="bi bi-star-fill" style="color:var(--warning)"></i> {{ d.rating }}</span>
        </div>

        <div class="flex items-center gap-2 muted" style="font-size:0.8rem;margin-bottom:1rem">
          <i class="bi bi-hospital"></i> {{ d.department }}
          <span style="margin:0 0.4rem">•</span>
          <i class="bi bi-people"></i> {{ d.patients }} pts
        </div>

        <div class="row-actions">
          <button class="btn btn-ghost btn-sm flex-1"><i class="bi bi-eye"></i> Profile</button>
          <button class="btn btn-outline btn-sm flex-1"><i class="bi bi-calendar"></i> Schedule</button>
          <button class="btn btn-ghost btn-sm btn-icon"><i class="bi bi-three-dots"></i></button>
        </div>
      </div>
    </div>

    <div v-if="filtered.length === 0" class="card card-pad">
      <div class="empty-state">
        <i class="bi bi-person-badge"></i>
        <h4>No doctors match</h4>
        <p>Try a different search or filter.</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const departments = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Radiology', 'Oncology']
const search = ref('')
const filterStatus = ref('')
const filterDept = ref('')

const doctors = ref([
  { id: 1, name: 'Dr. John Doe', specialty: 'Cardiologist', department: 'Cardiology', status: 'On Duty', rating: 4.9, patients: 124 },
  { id: 2, name: 'Dr. Maria Garcia', specialty: 'Neurologist', department: 'Neurology', status: 'On Duty', rating: 4.8, patients: 98 },
  { id: 3, name: 'Dr. Ahmed Khan', specialty: 'Orthopedic', department: 'Orthopedics', status: 'On Leave', rating: 4.6, patients: 76 },
  { id: 4, name: 'Dr. Lucy Smith', specialty: 'Pediatrician', department: 'Pediatrics', status: 'On Duty', rating: 4.9, patients: 210 },
  { id: 5, name: 'Dr. Robert Lee', specialty: 'Radiologist', department: 'Radiology', status: 'Offline', rating: 4.5, patients: 54 },
  { id: 6, name: 'Dr. Nina Patel', specialty: 'Oncologist', department: 'Oncology', status: 'On Duty', rating: 4.7, patients: 88 },
  { id: 7, name: 'Dr. Tom Becker', specialty: 'Cardiologist', department: 'Cardiology', status: 'On Duty', rating: 4.4, patients: 67 },
  { id: 8, name: 'Dr. Sara Wong', specialty: 'Neurologist', department: 'Neurology', status: 'On Leave', rating: 4.8, patients: 112 },
  { id: 9, name: 'Dr. Paul Adams', specialty: 'Pediatrician', department: 'Pediatrics', status: 'Offline', rating: 4.6, patients: 143 },
])

const filtered = computed(() =>
  doctors.value.filter(d => {
    const q = search.value.toLowerCase()
    const matchSearch = !q || d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q)
    const matchStatus = !filterStatus.value || d.status === filterStatus.value
    const matchDept = !filterDept.value || d.department === filterDept.value
    return matchSearch && matchStatus && matchDept
  })
)

const statusClass = (s) => ({ 'On Duty': 'badge-success', 'On Leave': 'badge-warning', 'Offline': 'badge-muted' }[s] || 'badge-muted')
const statusIcon = (s) => ({ 'On Duty': 'bi-patch-check', 'On Leave': 'bi-pause-circle', 'Offline': 'bi-power' }[s] || 'bi-circle')
const initials = (name) => name.replace('Dr. ', '').split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
</script>

<style scoped>
.flex-1 { flex: 1; }
</style>

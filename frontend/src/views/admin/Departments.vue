<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Departments</h1>
        <p class="page-subtitle">Overview of hospital departments and their capacity.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary"><i class="bi bi-building-add"></i> New Department</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--primary)"><i class="bi bi-building"></i></div>
        <div class="stat-body"><span class="stat-value">12</span><span class="stat-label">Departments</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--success)"><i class="bi bi-people"></i></div>
        <div class="stat-body"><span class="stat-value">486</span><span class="stat-label">Staff Members</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--warning)"><i class="bi bi-door-closed"></i></div>
        <div class="stat-body"><span class="stat-value">78%</span><span class="stat-label">Avg. Occupancy</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--purple)"><i class="bi bi-activity"></i></div>
        <div class="stat-body"><span class="stat-value">1.2k</span><span class="stat-label">Monthly Visits</span></div>
      </div>
    </div>

    <div class="grid grid-3">
      <div class="card card-hover card-pad" v-for="d in departments" :key="d.name">
        <div class="flex items-center gap-3" style="margin-bottom:1rem">
          <div class="dept-icon" :style="{ background: d.color }"><i :class="d.icon"></i></div>
          <div style="min-width:0">
            <div class="strong" style="font-size:1.05rem">{{ d.name }}</div>
            <div class="muted" style="font-size:0.78rem">{{ d.head }}</div>
          </div>
        </div>

        <div class="dept-stats">
          <div class="dept-stat">
            <span class="muted">Doctors</span>
            <strong>{{ d.doctors }}</strong>
          </div>
          <div class="dept-stat">
            <span class="muted">Nurses</span>
            <strong>{{ d.nurses }}</strong>
          </div>
          <div class="dept-stat">
            <span class="muted">Beds</span>
            <strong>{{ d.beds }}</strong>
          </div>
        </div>

        <div style="margin:1rem 0 0.5rem" class="flex items-center justify-between">
          <span class="muted" style="font-size:0.78rem">Occupancy</span>
          <span class="strong" style="font-size:0.78rem">{{ d.occupancy }}%</span>
        </div>
        <div class="dept-bar-track">
          <div class="dept-bar" :style="{ width: d.occupancy + '%', background: d.color }"></div>
        </div>

        <div class="row-actions mt-3">
          <button class="btn btn-ghost btn-sm flex-1"><i class="bi bi-eye"></i> View</button>
          <button class="btn btn-outline btn-sm flex-1"><i class="bi bi-pencil"></i> Edit</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const departments = ref([
  { name: 'Cardiology', head: 'Dr. John Doe', icon: 'bi bi-heart-pulse', color: '#2a7de1', doctors: 8, nurses: 22, beds: 40, occupancy: 85 },
  { name: 'Neurology', head: 'Dr. Maria Garcia', icon: 'bi bi-brain', color: '#8b5cf6', doctors: 6, nurses: 18, beds: 32, occupancy: 70 },
  { name: 'Orthopedics', head: 'Dr. Ahmed Khan', icon: 'bi bi-bandaid', color: '#10b981', doctors: 7, nurses: 15, beds: 28, occupancy: 60 },
  { name: 'Pediatrics', head: 'Dr. Lucy Smith', icon: 'bi bi-emoji-smile', color: '#f59e0b', doctors: 9, nurses: 25, beds: 36, occupancy: 92 },
  { name: 'Radiology', head: 'Dr. Robert Lee', icon: 'bi bi-image', color: '#ef4444', doctors: 5, nurses: 12, beds: 10, occupancy: 55 },
  { name: 'Oncology', head: 'Dr. Nina Patel', icon: 'bi bi-capsule-pill', color: '#0ea5e9', doctors: 6, nurses: 20, beds: 30, occupancy: 88 },
  { name: 'Emergency', head: 'Dr. Paul Adams', icon: 'bi bi-droplet-half', color: '#ec4899', doctors: 10, nurses: 30, beds: 24, occupancy: 95 },
  { name: 'Dermatology', head: 'Dr. Sara Wong', icon: 'bi bi-brightness-high', color: '#14b8a6', doctors: 4, nurses: 9, beds: 14, occupancy: 48 },
  { name: 'Ophthalmology', head: 'Dr. Tom Becker', icon: 'bi bi-eye', color: '#f97316', doctors: 5, nurses: 10, beds: 12, occupancy: 65 },
])
</script>

<style scoped>
.dept-icon {
  width: 48px; height: 48px; min-width: 48px;
  border-radius: 14px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.4rem; box-shadow: 0 6px 16px rgba(0,0,0,0.12);
}
.dept-stats {
  display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.5rem;
  background: var(--surface-2); border-radius: var(--radius-sm); padding: 0.75rem;
  text-align: center;
}
.dept-stat { display: flex; flex-direction: column; gap: 0.1rem; }
.dept-stat span { font-size: 0.7rem; }
.dept-stat strong { font-size: 1.05rem; color: var(--text-strong); }
.dept-bar-track {
  height: 8px; background: var(--gray-200); border-radius: 10px; overflow: hidden;
}
.dept-bar { height: 100%; border-radius: 10px; transition: width 0.6s ease; }
.flex-1 { flex: 1; }
</style>

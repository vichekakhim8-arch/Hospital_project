<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Super Admin Dashboard</h1>
        <p class="page-subtitle">Global oversight of all hospitals and the platform.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-arrow-clockwise"></i> Refresh</button>
        <button class="btn btn-primary"><i class="bi bi-plus-circle"></i> New Hospital</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--primary)"><i class="bi bi-hospital"></i></div>
        <div class="stat-body"><span class="stat-value">12</span><span class="stat-label">Hospitals</span><span class="stat-change up"><i class="bi bi-arrow-up"></i> 2</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--success)"><i class="bi bi-people"></i></div>
        <div class="stat-body"><span class="stat-value">8,420</span><span class="stat-label">Total Users</span><span class="stat-change up"><i class="bi bi-arrow-up"></i> 5%</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--warning)"><i class="bi bi-activity"></i></div>
        <div class="stat-body"><span class="stat-value">99.2%</span><span class="stat-label">Uptime</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--purple)"><i class="bi bi-shield-check"></i></div>
        <div class="stat-body"><span class="stat-value">3</span><span class="stat-label">Open Alerts</span></div>
      </div>
    </div>

    <div class="grid grid-2">
      <div class="card card-pad">
        <div class="card-head" style="padding:0 0 1rem;border:none"><h3>Platform Activity</h3><span class="sub">Last 8 months</span></div>
        <div class="bar-chart">
          <div v-for="(d,i) in activity" :key="i" class="bar-wrapper"><div class="bar" :style="{height:d+'%'}"></div><span class="bar-label">{{ labels[i] }}</span></div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head" style="padding:0 0 1rem;border:none"><h3>Hospitals by Status</h3></div>
        <div class="department-list">
          <div v-for="h in hospitals" :key="h.name" class="department-item">
            <span class="dept-name">{{ h.name }}</span>
            <div class="dept-bar-track"><div class="dept-bar" :style="{width:h.v+'%',background:h.c}"></div></div>
            <span class="dept-value">{{ h.v }}%</span>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-3">
      <div class="card-head" style="padding:0 0 1rem;border:none"><h3>System Health</h3><span class="sub">Real-time services</span></div>
      <div class="grid grid-3">
        <div class="health-item"><i class="bi bi-database-check" style="color:var(--success)"></i><div><div class="strong">Database</div><div class="muted" style="font-size:0.78rem">Operational</div></div></div>
        <div class="health-item"><i class="bi bi-hdd-network" style="color:var(--success)"></i><div><div class="strong">API Gateway</div><div class="muted" style="font-size:0.78rem">Operational</div></div></div>
        <div class="health-item"><i class="bi bi-cloud-arrow-up" style="color:var(--warning)"></i><div><div class="strong">Backup Sync</div><div class="muted" style="font-size:0.78rem">Pending</div></div></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug']
const activity = [62,58,70,66,80,74,88,92]
const hospitals = [
  { name: 'Central Medical', v: 96, c: '#2a7de1' },
  { name: 'Northside Clinic', v: 82, c: '#10b981' },
  { name: 'Eastview Hospital', v: 74, c: '#8b5cf6' },
  { name: 'Southgate Care', v: 90, c: '#f59e0b' },
  { name: 'Westend Health', v: 68, c: '#ef4444' },
]
</script>

<style scoped>
.bar-chart { display:flex; align-items:flex-end; justify-content:space-around; height:180px; gap:0.5rem; }
.bar-wrapper { display:flex; flex-direction:column; align-items:center; gap:0.4rem; flex:1; }
.bar { width:32px; border-radius:6px 6px 0 0; background:var(--primary); min-height:4px; transition:height .5s; }
.bar-label { font-size:0.7rem; color:var(--text-muted); }
.department-list { display:flex; flex-direction:column; gap:0.7rem; }
.department-item { display:flex; align-items:center; gap:0.75rem; }
.dept-name { font-size:0.82rem; font-weight:500; min-width:120px; }
.dept-bar-track { flex:1; height:8px; background:var(--gray-200); border-radius:10px; overflow:hidden; }
.dept-bar { height:100%; border-radius:10px; }
.dept-value { font-size:0.78rem; font-weight:600; min-width:38px; text-align:right; }
.health-item { display:flex; align-items:center; gap:0.75rem; padding:0.6rem 0; }
.health-item i { font-size:1.4rem; }
</style>

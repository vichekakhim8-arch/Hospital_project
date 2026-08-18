<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Reports</h1>
        <p class="page-subtitle">Platform-wide analytics across all hospitals.</p>
      </div>
      <div class="page-actions">
        <select class="form-select" style="width:auto"><option>This Month</option><option>This Quarter</option><option>This Year</option></select>
        <button class="btn btn-primary"><i class="bi bi-download"></i> Export</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-people"></i></div><div class="stat-body"><span class="stat-value">142k</span><span class="stat-label">Patient Visits</span><span class="stat-change up"><i class="bi bi-arrow-up"></i> 9%</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-cash"></i></div><div class="stat-body"><span class="stat-value">$12.4M</span><span class="stat-label">Revenue</span><span class="stat-change up"><i class="bi bi-arrow-up"></i> 14%</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-hospital"></i></div><div class="stat-body"><span class="stat-value">12</span><span class="stat-label">Hospitals</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-activity"></i></div><div class="stat-body"><span class="stat-value">94%</span><span class="stat-label">Satisfaction</span></div></div>
    </div>

    <div class="grid grid-2">
      <div class="card card-pad">
        <div class="card-head" style="padding:0 0 1rem;border:none"><h3>Revenue by Hospital</h3></div>
        <div class="department-list">
          <div v-for="h in revenue" :key="h.name" class="department-item">
            <span class="dept-name">{{ h.name }}</span>
            <div class="dept-bar-track"><div class="dept-bar" :style="{width:h.v+'%',background:h.c}"></div></div>
            <span class="dept-value">{{ h.v }}%</span>
          </div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head" style="padding:0 0 1rem;border:none"><h3>Visits Trend</h3></div>
        <div class="bar-chart">
          <div v-for="(d,i) in trend" :key="i" class="bar-wrapper"><div class="bar" :style="{height:d+'%'}"></div><span class="bar-label">{{ labels[i] }}</span></div>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-3">
      <div class="card-head" style="padding:0 0 1rem;border:none"><h3>Quick Reports</h3><span class="sub">Generate detailed exports</span></div>
      <div class="grid grid-3">
        <button class="card card-hover card-pad text-left" style="cursor:pointer;border:none;text-align:left"><i class="bi bi-hospital" style="font-size:1.4rem;color:var(--primary)"></i><div class="strong mt-3">Hospital Report</div><div class="muted" style="font-size:0.8rem">Per-hospital performance</div></button>
        <button class="card card-hover card-pad text-left" style="cursor:pointer;border:none;text-align:left"><i class="bi bi-cash-coin" style="font-size:1.4rem;color:var(--success)"></i><div class="strong mt-3">Financial Report</div><div class="muted" style="font-size:0.8rem">Revenue & invoices</div></button>
        <button class="card card-hover card-pad text-left" style="cursor:pointer;border:none;text-align:left"><i class="bi bi-shield-check" style="font-size:1.4rem;color:var(--purple)"></i><div class="strong mt-3">Compliance Report</div><div class="muted" style="font-size:0.8rem">Audit & security</div></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug']
const trend = [55,62,58,70,68,82,75,90]
const revenue = [
  { name: 'Central Medical', v: 92, c: '#2a7de1' },
  { name: 'Eastview Hospital', v: 80, c: '#10b981' },
  { name: 'Westend Health', v: 65, c: '#8b5cf6' },
  { name: 'Northside Clinic', v: 58, c: '#f59e0b' },
  { name: 'Southgate Care', v: 44, c: '#ef4444' },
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
.text-left { text-align:left; }
</style>

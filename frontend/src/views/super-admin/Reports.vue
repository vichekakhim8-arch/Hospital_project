<template>
  <div class="page">
    <PageHeader title="Reports" subtitle="Platform-wide analytics across all hospitals.">
      <template #actions>
        <select class="form-select" style="width:auto" v-model="period" aria-label="Report period">
          <option>This Month</option>
          <option>This Quarter</option>
          <option>This Year</option>
        </select>
        <button class="btn btn-primary" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="super-admin-reports-card-order" />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head">
          <div><h3>Revenue by Hospital</h3><span class="sub">Share of total revenue</span></div>
        </div>
        <div class="department-list">
          <div v-for="h in revenue" :key="h.name" class="department-item">
            <span class="dept-name">{{ h.name }}</span>
            <div class="dept-bar-track"><div class="dept-bar" :style="{width:h.v+'%',background:h.c}"></div></div>
            <span class="dept-value">{{ h.v }}%</span>
          </div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head">
          <div><h3>Visits Trend</h3><span class="sub">Last 8 months</span></div>
        </div>
        <div class="bar-chart">
          <div v-for="(d,i) in trend" :key="i" class="bar-wrapper"><div class="bar" :style="{height:d+'%'}"></div><span class="bar-label">{{ labels[i] }}</span></div>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-3">
      <div class="card-head">
        <div><h3>Quick Reports</h3><span class="sub">Generate detailed exports</span></div>
      </div>
      <div class="grid grid-3">
        <button class="card card-hover card-pad quick-report" type="button" @click="quickReport('Hospital Report')"><i class="bi bi-hospital" aria-hidden="true"></i><div class="strong mt-3">Hospital Report</div><div class="muted quick-desc">Per-hospital performance</div></button>
        <button class="card card-hover card-pad quick-report" type="button" @click="quickReport('Financial Report')"><i class="bi bi-cash-coin" style="color:var(--success)" aria-hidden="true"></i><div class="strong mt-3">Financial Report</div><div class="muted quick-desc">Revenue & invoices</div></button>
        <button class="card card-hover card-pad quick-report" type="button" @click="quickReport('Compliance Report')"><i class="bi bi-shield-check" style="color:var(--purple)" aria-hidden="true"></i><div class="strong mt-3">Compliance Report</div><div class="muted quick-desc">Audit & security</div></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'

const toast = useToast()

const metricCards = [
  { id: 'patient-visits', label: 'Patient Visits', value: '142k', icon: 'bi bi-people', color: 'var(--primary)', change: '9%' },
  { id: 'revenue', label: 'Revenue', value: '$12.4M', icon: 'bi bi-cash', color: 'var(--success)', change: '14%' },
  { id: 'hospitals', label: 'Hospitals', value: '12', icon: 'bi bi-hospital', color: 'var(--warning)' },
  { id: 'satisfaction', label: 'Satisfaction', value: '94%', icon: 'bi bi-activity', color: 'var(--purple)' },
]

const period = ref('This Month')
const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug']
const trend = [55,62,58,70,68,82,75,90]
const revenue = [
  { name: 'Central Medical', v: 92, c: '#0284c7' },
  { name: 'Eastview Hospital', v: 80, c: '#16a34a' },
  { name: 'Westend Health', v: 65, c: '#7c3aed' },
  { name: 'Northside Clinic', v: 58, c: '#f59e0b' },
  { name: 'Southgate Care', v: 44, c: '#dc2626' },
]

const handleExport = () => {
  toast.info('Report export is being prepared…')
}

const quickReport = (name) => {
  toast.info(`${name} generation is starting…`)
}
</script>

<style scoped>
.bar-chart { display:flex; align-items:flex-end; justify-content:space-around; height:170px; gap:0.5rem; }
.bar-wrapper { display:flex; flex-direction:column; align-items:center; gap:0.4rem; flex:1; }
.bar { width:30px; border-radius:6px 6px 0 0; background:var(--primary); min-height:4px; transition:height .5s; }
.bar-label { font-size:11.5px; color:var(--text-muted); }
.department-list { display:flex; flex-direction:column; gap:0.7rem; }
.department-item { display:flex; align-items:center; gap:0.75rem; }
.dept-name { font-size:13px; font-weight:500; min-width:110px; }
.dept-bar-track { flex:1; height:8px; background:var(--gray-200); border-radius:10px; overflow:hidden; }
.dept-bar { height:100%; border-radius:10px; }
.dept-value { font-size:12.5px; font-weight:600; min-width:38px; text-align:right; }

.quick-report {
  cursor: pointer;
  text-align: left;
  font-family: inherit;
  border: 1px solid var(--border);
}
.quick-report i { font-size: 1.3rem; color: var(--primary); }
.quick-desc { font-size: 12.5px; }
</style>

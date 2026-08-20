<template>
  <div class="page">
    <PageHeader title="Reports" subtitle="Platform-wide analytics.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="loadData">
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
        <button class="btn btn-primary" type="button" @click="goTo('/reports/dashboard')">
          <i class="bi bi-file-earmark-bar-graph" aria-hidden="true"></i>
          View Reports
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="super-admin-reports-card-order" />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head">
          <div><h3>Appointments by Status</h3><span class="sub">Current distribution</span></div>
        </div>
        <div class="department-list">
          <div v-for="row in statusRows" :key="row.name" class="department-item">
            <span class="dept-name">{{ row.name }}</span>
            <div class="dept-bar-track"><div class="dept-bar" :style="{width:row.v+'%',background:row.c}"></div></div>
            <span class="dept-value">{{ row.v }}%</span>
          </div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head">
          <div><h3>Appointments Trend</h3><span class="sub">Last 7 days</span></div>
        </div>
        <div class="bar-chart">
          <div v-for="(d,i) in trend" :key="i" class="bar-wrapper">
            <div class="bar" :style="{height:barHeight(d)+'%'}"></div>
            <span class="bar-label">{{ labels[i] }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-3">
      <div class="card-head">
        <div><h3>Quick Reports</h3><span class="sub">Generate detailed exports</span></div>
      </div>
      <div class="grid grid-3">
        <button class="card card-hover card-pad quick-report" type="button" @click="goTo('/reports/patient-reports')"><i class="bi bi-people" aria-hidden="true"></i><div class="strong mt-3">Patient Report</div><div class="muted quick-desc">Demographics & patient activity</div></button>
        <button class="card card-hover card-pad quick-report" type="button" @click="goTo('/reports/pharmacy-reports')"><i class="bi bi-cash-coin" style="color:var(--success)" aria-hidden="true"></i><div class="strong mt-3">Pharmacy Report</div><div class="muted quick-desc">Dispensing & sales</div></button>
        <button class="card card-hover card-pad quick-report" type="button" @click="goTo('/reports/medical-reports')"><i class="bi bi-activity" style="color:var(--purple)" aria-hidden="true"></i><div class="strong mt-3">Medical Report</div><div class="muted quick-desc">Clinical performance</div></button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { reportService } from '../../services/reportService'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import { formatCurrency, getGreeting } from '../../utils/formatters.js'

const toast = useToast()
const router = useRouter()
const auth = useAuthStore()

const summary = ref(null)

const STATUS_COLORS = {
  pending: 'var(--warning)',
  confirmed: 'var(--primary)',
  completed: 'var(--success)',
  cancelled: 'var(--danger)',
}

const metricCards = computed(() => {
  const s = summary.value || {}
  return [
    { id: 'patients', label: 'Total Patients', value: String(s.total_patients ?? 0), icon: 'bi bi-people', color: 'var(--primary)' },
    { id: 'users', label: 'Total Users', value: String(s.total_users ?? 0), icon: 'bi bi-person-badge', color: 'var(--success)' },
    { id: 'revenue', label: 'Revenue', value: formatCurrency(s.revenue ?? 0), icon: 'bi bi-cash', color: 'var(--warning)' },
    { id: 'appointments', label: "Today's Appointments", value: String(s.today_appointments ?? 0), icon: 'bi bi-calendar-check', color: 'var(--purple)' },
  ]
})

const statusRows = computed(() => {
  const byStatus = summary.value?.appointments_by_status || {}
  const rows = Object.entries(byStatus).map(([name, count]) => ({
    name: String(name).charAt(0).toUpperCase() + String(name).slice(1),
    count,
    v: 0,
    c: STATUS_COLORS[name] || 'var(--primary)',
  }))
  const total = rows.reduce((sum, r) => sum + r.count, 0) || 1
  rows.forEach((r) => {
    r.v = Math.round((r.count / total) * 100)
  })
  return rows.sort((a, b) => b.count - a.count)
})

const labels = computed(() => {
  const days = summary.value?.appointments_last_7_days || []
  return days.map((d) => String(d.date).slice(5))
})

const trend = computed(() => summary.value?.appointments_last_7_days || [])

function barHeight(d) {
  const max = Math.max(1, ...trend.value.map((x) => x.total))
  return Math.round((d.total / max) * 100)
}

async function loadData() {
  try {
    const res = await reportService.getSummary()
    summary.value = res?.data ?? res ?? null
  } catch (e) {
    toast.error(e.message)
  }
}

function goTo(path) {
  router.push(path)
}

onMounted(loadData)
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
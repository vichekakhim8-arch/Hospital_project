<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="loadData">
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
      </template>
    </DashboardHeader>

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="super-admin-dashboard-view"
    />

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="super-admin-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
    />

    <div class="split-2">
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
      <div class="card card-pad">
        <div class="card-head">
          <div><h3>Appointments by Status</h3><span class="sub">Current distribution</span></div>
        </div>
        <div class="department-list">
          <div v-for="h in statusRows" :key="h.name" class="department-item">
            <span class="dept-name">{{ h.name }}</span>
            <div class="dept-bar-track"><div class="dept-bar" :style="{width:h.v+'%',background:h.c}"></div></div>
            <span class="dept-value">{{ h.v }}%</span>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-3">
      <div class="card-head">
        <div><h3>System Health</h3><span class="sub">Real-time services</span></div>
      </div>
      <div class="grid grid-3">
        <div class="health-item"><i class="bi bi-database-check" style="color:var(--success)" aria-hidden="true"></i><div><div class="strong">Database</div><div class="muted">Operational</div></div></div>
        <div class="health-item"><i class="bi bi-hdd-network" style="color:var(--success)" aria-hidden="true"></i><div><div class="strong">API Gateway</div><div class="muted">Operational</div></div></div>
        <div class="health-item"><i class="bi bi-server" style="color:var(--success)" aria-hidden="true"></i><div><div class="strong">Web Server</div><div class="muted">Operational</div></div></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { reportService } from '../../services/reportService'
import { getGreeting, getTodayLabel, formatCurrency } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'

const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Global oversight of the platform — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const summary = ref(null)

const metricCards = computed(() => {
  const s = summary.value || {}
  return [
    { id: 'patients', label: 'Total Patients', value: String(s.total_patients ?? 0), icon: 'bi bi-people', color: 'var(--primary)', group: 'Patients' },
    { id: 'doctors', label: 'Active Doctors', value: String(s.total_doctors ?? 0), icon: 'bi bi-person-heart', color: 'var(--info)', group: 'Staff' },
    { id: 'users', label: 'Total Users', value: String(s.total_users ?? 0), icon: 'bi bi-person-badge', color: 'var(--success)', group: 'Staff' },
    { id: 'revenue', label: 'Revenue', value: formatCurrency(s.revenue ?? 0), icon: 'bi bi-cash', color: 'var(--warning)', group: 'Financial' },
    { id: 'today-appointments', label: "Today's Appointments", value: String(s.today_appointments ?? 0), icon: 'bi bi-calendar-check', color: 'var(--purple)', group: 'Appointments' },
    { id: 'pending-appointments', label: 'Pending Appointments', value: String(s.pending_appointments ?? 0), icon: 'bi bi-hourglass-split', color: 'var(--danger)', group: 'Appointments' },
    { id: 'today-queues', label: "Today's Queues", value: String(s.today_queues ?? 0), icon: 'bi bi-signpost-split', color: 'var(--primary)', group: 'Appointments' },
  ]
})

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards.value : metricCards.value.filter((card) => card.group === activeCategory.value)
)

const STATUS_COLORS = {
  pending: 'var(--warning)',
  confirmed: 'var(--primary)',
  completed: 'var(--success)',
  cancelled: 'var(--danger)',
}

const labels = computed(() => {
  const days = summary.value?.appointments_last_7_days || []
  return days.map((d) => String(d.date).slice(5))
})

const trend = computed(() => summary.value?.appointments_last_7_days || [])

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
.health-item { display:flex; align-items:center; gap:0.75rem; padding:0.6rem 0; }
.health-item i { font-size:1.3rem; }
</style>
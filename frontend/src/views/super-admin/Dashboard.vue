<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleRefresh">
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
        <button class="btn btn-primary" type="button" @click="handleNewHospital">
          <i class="bi bi-plus-circle" aria-hidden="true"></i>
          New Hospital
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
          <div><h3>Platform Activity</h3><span class="sub">Last 8 months</span></div>
        </div>
        <div class="bar-chart">
          <div v-for="(d,i) in activity" :key="i" class="bar-wrapper"><div class="bar" :style="{height:d+'%'}"></div><span class="bar-label">{{ labels[i] }}</span></div>
        </div>
      </div>
      <div class="card card-pad">
        <div class="card-head">
          <div><h3>Hospitals by Status</h3><span class="sub">Occupancy overview</span></div>
        </div>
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
      <div class="card-head">
        <div><h3>System Health</h3><span class="sub">Real-time services</span></div>
      </div>
      <div class="grid grid-3">
        <div class="health-item"><i class="bi bi-database-check" style="color:var(--success)" aria-hidden="true"></i><div><div class="strong">Database</div><div class="muted">Operational</div></div></div>
        <div class="health-item"><i class="bi bi-hdd-network" style="color:var(--success)" aria-hidden="true"></i><div><div class="strong">API Gateway</div><div class="muted">Operational</div></div></div>
        <div class="health-item"><i class="bi bi-cloud-arrow-up" style="color:var(--warning)" aria-hidden="true"></i><div><div class="strong">Backup Sync</div><div class="muted">Pending</div></div></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'

const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Global oversight of all hospitals and the platform — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const metricCards = [
  { id: 'hospitals', label: 'Hospitals', value: '12', icon: 'bi bi-hospital', color: 'var(--primary)', change: '2', group: 'Network' },
  { id: 'total-users', label: 'Total Users', value: '8,420', icon: 'bi bi-people', color: 'var(--success)', change: '5%', group: 'Network' },
  { id: 'uptime', label: 'Uptime', value: '99.2%', icon: 'bi bi-activity', color: 'var(--warning)', group: 'Health' },
  { id: 'open-alerts', label: 'Open Alerts', value: '3', icon: 'bi bi-shield-check', color: 'var(--purple)', group: 'Health' },
]

const categories = computed(() => ['All', ...new Set(metricCards.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards : metricCards.filter((card) => card.group === activeCategory.value)
)

const labels = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug']
const activity = [62,58,70,66,80,74,88,92]
const hospitals = [
  { name: 'Central Medical', v: 96, c: '#2563eb' },
  { name: 'Northside Clinic', v: 82, c: '#10b981' },
  { name: 'Eastview Hospital', v: 74, c: '#8b5cf6' },
  { name: 'Southgate Care', v: 90, c: '#f59e0b' },
  { name: 'Westend Health', v: 68, c: '#ef4444' },
]

const handleRefresh = () => {
  toast.info('Dashboard data refreshed')
}

const handleNewHospital = () => {
  toast.info('New hospital form is opening\u2026')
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
.health-item { display:flex; align-items:center; gap:0.75rem; padding:0.6rem 0; }
.health-item i { font-size:1.3rem; }
</style>

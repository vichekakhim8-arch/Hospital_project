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
      view-storage-key="reports-dashboard-view"
    />

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="reports-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
    />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Appointments Trend</h3>
          <span class="badge badge-info">Last 7 days</span>
        </div>
        <div class="bar-chart">
          <div v-for="(bar, index) in chartData" :key="index" class="bar-wrapper">
            <div class="bar" :style="{ height: barHeight(bar) + '%' }"></div>
            <span class="bar-label">{{ chartLabels[index] }}</span>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Completion Rate</h3>
          <span class="badge badge-info">Updated</span>
        </div>
        <div class="ring-wrap">
          <div class="ring-chart">
            <div class="ring-inner">
              <strong>{{ completionRate }}%</strong>
              <small>Appointments completed</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-3">
      <div class="card-head compact">
        <h3>Report Categories</h3>
        <span class="sub">Available summaries</span>
      </div>
      <div class="report-grid">
        <div class="report-card card card-hover" v-for="report in reports" :key="report.title" @click="goTo(report.path)">
          <i :class="report.icon" aria-hidden="true"></i>
          <span class="report-title">{{ report.title }}</span>
          <small>{{ report.desc }}</small>
        </div>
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
import { getGreeting, getTodayLabel, formatCurrency } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'

const toast = useToast()
const router = useRouter()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Operational view of patient care and performance — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const summary = ref(null)

const metricCards = computed(() => {
  const s = summary.value || {}
  return [
    { id: 'patients', label: 'Total Patients', value: String(s.total_patients ?? 0), color: 'var(--primary)', icon: 'bi bi-people-fill', group: 'Patient Flow' },
    { id: 'doctors', label: 'Active Doctors', value: String(s.total_doctors ?? 0), color: 'var(--success)', icon: 'bi bi-heart-pulse', group: 'Staff' },
    { id: 'appointments', label: "Today's Appointments", value: String(s.today_appointments ?? 0), color: 'var(--warning)', icon: 'bi bi-calendar-check', group: 'Patient Flow' },
    { id: 'revenue', label: 'Revenue', value: formatCurrency(s.revenue ?? 0), color: 'var(--purple)', icon: 'bi bi-cash-stack', group: 'Financial' },
    { id: 'pending', label: 'Pending Appointments', value: String(s.pending_appointments ?? 0), color: 'var(--danger)', icon: 'bi bi-hourglass-split', group: 'Patient Flow' },
    { id: 'queues', label: "Today's Queues", value: String(s.today_queues ?? 0), color: 'var(--info)', icon: 'bi bi-signpost-split', group: 'Patient Flow' },
  ]
})

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const chartLabels = computed(() => {
  const days = summary.value?.appointments_last_7_days || []
  return days.map((d) => String(d.date).slice(5))
})

const chartData = computed(() => summary.value?.appointments_last_7_days || [])

function barHeight(d) {
  const max = Math.max(1, ...chartData.value.map((x) => x.total))
  return Math.round((d.total / max) * 100)
}

const completionRate = computed(() => {
  const byStatus = summary.value?.appointments_by_status || {}
  const total = Object.values(byStatus).reduce((sum, n) => sum + Number(n), 0)
  if (!total) return 0
  return Math.round(((Number(byStatus.completed) || 0) / total) * 100)
})

const reports = ref([
  { title: 'Patient Reports', desc: 'Demographics and patient activity', icon: 'bi bi-people', path: '/reports/patient-reports' },
  { title: 'Pharmacy Reports', desc: 'Dispensing and sales performance', icon: 'bi bi-prescription2', path: '/reports/pharmacy-reports' },
  { title: 'Medical Reports', desc: 'Clinical performance overview', icon: 'bi bi-activity', path: '/reports/medical-reports' },
  { title: 'Revenue Report', desc: 'Billing and pharmacy revenue', icon: 'bi bi-currency-dollar', path: '/reports/dashboard' },
])

function goTo(path) {
  router.push(path)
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
.bar-chart {
  height: 190px;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  align-items: end;
  gap: 0.75rem;
  padding: 1rem 0.25rem 0.1rem;
}

.bar-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: end;
  gap: 0.5rem;
}

.bar {
  width: 100%;
  max-width: 32px;
  border-radius: 8px 8px 0 0;
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.92), rgba(37, 99, 235, 0.45));
  min-height: 16px;
}

.bar-label {
  font-size: 11.5px;
  color: var(--text-muted);
}

.ring-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.ring-chart {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: conic-gradient(var(--primary) 0 v-bind(completionRate + '%'), var(--gray-200) v-bind(completionRate + '%') 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ring-inner {
  width: 108px;
  height: 108px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.ring-inner strong {
  font-size: 24px;
  color: var(--text-strong);
}

.ring-inner small {
  color: var(--text-muted);
  font-size: 12px;
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.report-card {
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  cursor: pointer;
}

.report-card i {
  color: var(--primary);
  font-size: 1.3rem;
}

.report-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-strong);
}

.report-card small {
  color: var(--text-muted);
  font-size: 12.5px;
  line-height: 1.5;
}

@media (max-width: 860px) {
  .report-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 700px) {
  .report-grid {
    grid-template-columns: 1fr;
  }
}
</style>
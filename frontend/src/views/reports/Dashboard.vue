<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="onPeriod">
          <i class="bi bi-file-earmark-bar-graph" aria-hidden="true"></i>
          Generate Report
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
          <h3>Performance Trend</h3>
          <span class="badge badge-success"><i class="bi bi-arrow-up" aria-hidden="true"></i> +18.5%</span>
        </div>
        <div class="bar-chart">
          <div v-for="(bar, index) in chartData" :key="index" class="bar-wrapper">
            <div class="bar" :style="{ height: bar + '%' }"></div>
            <span class="bar-label">{{ chartLabels[index] }}</span>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Quality Score</h3>
          <span class="badge badge-info">Updated</span>
        </div>
        <div class="ring-wrap">
          <div class="ring-chart">
            <div class="ring-inner">
              <strong>96%</strong>
              <small>Care quality</small>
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
        <div class="report-card card card-hover" v-for="report in reports" :key="report.title">
          <i :class="report.icon" aria-hidden="true"></i>
          <span class="report-title">{{ report.title }}</span>
          <small>{{ report.desc }}</small>
        </div>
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
const subtitle = computed(() => `Operational view of patient care, quality and performance — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const stats = ref([
  { label: 'Admissions', value: '1,284', color: 'var(--primary)', icon: 'bi bi-lungs', change: 12, up: true, group: 'Patient Flow' },
  { label: 'Discharges', value: '912', color: 'var(--success)', icon: 'bi bi-check2-circle', change: 8, up: true, group: 'Patient Flow' },
  { label: 'Emergency', value: '346', color: 'var(--warning)', icon: 'bi bi-activity', change: 5, up: true, group: 'Emergency' },
  { label: 'Avg. Stay', value: '3.6d', color: 'var(--purple)', icon: 'bi bi-clock-history', change: 2, up: false, group: 'Patient Flow' },
])

const metricCards = computed(() =>
  stats.value.map((stat) => ({
    id: stat.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    label: stat.label,
    value: stat.value,
    icon: stat.icon,
    color: stat.color,
    group: stat.group,
    change: stat.change + '%',
    trend: stat.up ? 'up' : 'down',
  }))
)

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const chartLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const chartData = [42, 55, 60, 58, 74, 81, 78, 92]

const reports = ref([
  { title: 'Patient Outcomes', desc: 'Recovery cycle and treatment effectiveness', icon: 'bi bi-heart-pulse' },
  { title: 'Financial Health', desc: 'Revenue, savings and payment performance', icon: 'bi bi-currency-dollar' },
  { title: 'Inventory Flow', desc: 'Stock movement and pharmacy utilization', icon: 'bi bi-box-seam' },
  { title: 'Department Review', desc: 'Operational load by clinical unit', icon: 'bi bi-building' },
])

const handleExport = () => {
  toast.info('Report export is being prepared…')
}

const onPeriod = () => {
  toast.info('Report generation is being prepared…')
}
</script>

<style scoped>
.bar-chart {
  height: 190px;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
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
  background: conic-gradient(var(--primary) 0 96%, var(--gray-200) 96% 100%);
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

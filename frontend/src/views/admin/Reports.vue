<template>
  <div class="page">
    <PageHeader title="Reports" subtitle="Hospital operations, patient outcomes, and financial performance.">
      <template #actions>
        <select class="form-select" v-model="range" aria-label="Report period" style="width: auto">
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

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-reports-card-order" />

    <!-- Charts -->
    <div class="content-grid two-col">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Revenue Trend</h3>
          <span class="chip success">+14.2%</span>
        </div>
        <div class="bar-chart" role="img" aria-label="Monthly revenue trend bar chart">
          <div v-for="(bar, index) in trend" :key="index" class="bar-wrapper">
            <div class="bar" :style="{ height: bar + '%' }"></div>
            <span class="bar-label">{{ labels[index] }}</span>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Department Utilization</h3>
          <span class="chip neutral">Live</span>
        </div>
        <div class="department-list">
          <div v-for="dept in departments" :key="dept.name" class="department-item">
            <span class="dept-name">{{ dept.name }}</span>
            <div class="dept-bar-track">
              <div class="dept-bar" :style="{ width: dept.value + '%', background: dept.color }"></div>
            </div>
            <span class="dept-value">{{ dept.value }}%</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Quick reports -->
    <div class="card card-pad">
      <div class="card-head compact">
        <h3>Quick Reports</h3>
        <span class="sub">Generate executive summaries</span>
      </div>

      <div class="report-grid">
        <button v-for="report in quickReports" :key="report.title" class="report-card" type="button" @click="generateReport(report.title)">
          <i :class="report.icon" aria-hidden="true"></i>
          <span class="report-title">{{ report.title }}</span>
          <small>{{ report.desc }}</small>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'

const toast = useToast()

const range = ref('This Month')

const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const trend = [46, 58, 52, 66, 71, 80, 74, 92]

const stats = ref([
  { label: 'Patient Visits', value: '4,120', color: 'var(--primary)', icon: 'bi bi-people-fill', trend: 8 },
  { label: 'Revenue', value: '$412K', color: 'var(--success)', icon: 'bi bi-currency-dollar', trend: 15 },
  { label: 'Bed Occupancy', value: '78%', color: 'var(--warning)', icon: 'bi bi-hospital', trend: 6 },
  { label: 'Satisfaction', value: '96%', color: 'var(--purple)', icon: 'bi bi-activity', trend: 4 },
])

const departments = ref([
  { name: 'Cardiology', value: 88, color: '#2a7de1' },
  { name: 'Neurology', value: 74, color: '#8b5cf6' },
  { name: 'Orthopedics', value: 69, color: '#10b981' },
  { name: 'Pediatrics', value: 91, color: '#f59e0b' },
  { name: 'Oncology', value: 76, color: '#ef4444' },
])

const quickReports = [
  { title: 'Patient Report', desc: 'Demographics & visit analytics', icon: 'bi bi-people-fill' },
  { title: 'Financial Report', desc: 'Revenue, invoices & collections', icon: 'bi bi-cash-stack' },
  { title: 'Pharmacy Report', desc: 'Inventory, sales & restocks', icon: 'bi bi-capsule' },
  { title: 'Clinical Report', desc: 'Outcomes & department metrics', icon: 'bi bi-clipboard2-pulse' },
]

const metricCards = computed(() =>
  stats.value.map((stat) => ({
    id: stat.label.toLowerCase().replace(/\s+/g, '-'),
    label: stat.label,
    value: stat.value,
    icon: stat.icon,
    color: stat.color,
    change: `${Math.abs(stat.trend)}% vs last ${range.value.toLowerCase()}`,
    trend: stat.trend > 0 ? 'up' : 'down',
  }))
)

const handleExport = () => {
  toast.info(`Exporting ${range.value} report…`)
}

const generateReport = (title) => {
  toast.info(`Generating ${title}…`)
}
</script>

<style scoped>
.page {
  padding-bottom: 1.5rem;
}

.content-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-bottom: 1rem;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.card-head h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
}

.sub {
  color: var(--text-muted);
  font-size: 12.5px;
  font-weight: 500;
}

.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 50px;
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 600;
}

.chip.success {
  background: var(--success-soft);
  color: var(--success-dark);
}

.chip.neutral {
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.bar-chart {
  height: 200px;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  align-items: end;
  gap: 0.6rem;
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
  max-width: 30px;
  border-radius: 8px 8px 0 0;
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.9), rgba(37, 99, 235, 0.45));
  min-height: 16px;
}

.bar-label {
  font-size: 11px;
  color: var(--text-muted);
}

.department-list {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
}

.department-item {
  display: grid;
  grid-template-columns: 110px 1fr auto;
  align-items: center;
  gap: 0.8rem;
}

.dept-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-strong);
}

.dept-bar-track {
  width: 100%;
  height: 8px;
  border-radius: 50px;
  overflow: hidden;
  background: var(--gray-200);
}

.dept-bar {
  height: 100%;
  border-radius: inherit;
}

.dept-value {
  min-width: 38px;
  text-align: right;
  font-weight: 600;
  font-size: 13px;
  color: var(--text-strong);
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.report-card {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: linear-gradient(180deg, var(--surface), var(--gray-50));
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  text-align: left;
  cursor: pointer;
  transition: all var(--transition);
}

.report-card:hover {
  transform: translateY(-1px);
  box-shadow: var(--shadow);
  border-color: var(--primary-soft-2);
}

.report-card i {
  font-size: 1.3rem;
  color: var(--primary);
}

.report-title {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-strong);
}

.report-card small {
  font-size: 12px;
  color: var(--text-muted);
  line-height: 1.45;
}

@media (max-width: 980px) {
  .content-grid {
    grid-template-columns: 1fr;
  }

  .report-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 560px) {
  .report-grid,
  .department-item {
    grid-template-columns: 1fr;
  }

  .dept-name,
  .dept-value {
    text-align: left;
  }
}
</style>

<template>
  <div class="page">
    <PageHeader title="Reports" subtitle="Hospital operations, patient outcomes, and financial performance.">
      <template #actions>
        <select class="form-select" v-model="range" aria-label="Report period" style="width: auto">
          <option>This Month</option>
          <option>This Quarter</option>
          <option>This Year</option>
        </select>
        <button class="btn btn-primary" type="button" @click="handleExport" :disabled="loading">
          <span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-reports-card-order" />

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />
    <template v-else>
      <!-- Charts -->
      <div class="content-grid two-col">
        <div class="card card-pad">
          <div class="card-head compact">
            <h3>Revenue Trend</h3>
          </div>
          <template v-if="revenueSeries().length">
            <div class="bar-chart" role="img" aria-label="Monthly revenue trend bar chart">
              <div v-for="(bar, index) in trend" :key="index" class="bar-wrapper">
                <div class="bar" :style="{ height: bar + '%' }"></div>
                <span class="bar-label">{{ labels[index] }}</span>
              </div>
            </div>
          </template>
          <EmptyState v-else icon="bi bi-bar-chart" title="No revenue data" message="Revenue trends will appear here once data is available." />
        </div>

        <div class="card card-pad">
          <div class="card-head compact">
            <h3>Department Utilization</h3>
          </div>
          <template v-if="departments.length">
            <div class="department-list">
              <div v-for="dept in departments" :key="dept.name" class="department-item">
                <span class="dept-name">{{ dept.name }}</span>
                <div class="dept-bar-track">
                  <div class="dept-bar" :style="{ width: dept.value + '%', background: dept.color }"></div>
                </div>
                <span class="dept-value">{{ dept.value }}%</span>
              </div>
            </div>
          </template>
          <EmptyState v-else icon="bi bi-building" title="No department data" message="Department utilization will appear here once data is available." />
        </div>
      </div>

      <!-- Quick reports -->
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Quick Reports</h3>
          <span class="sub">Generate executive summaries</span>
        </div>

        <div class="report-grid">
          <button v-for="report in quickReports" :key="report.title" class="report-card" type="button" @click="generateReport(report.title)" :disabled="loading">
            <i :class="report.icon" aria-hidden="true"></i>
            <span class="report-title">{{ report.title }}</span>
            <small>{{ report.desc }}</small>
          </button>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getReports, getPatientReport, getPharmacyReport, getRevenueReport } from '../../services/reportService'
import { formatCurrency, toNumber } from '../../utils/formatters.js'

const toast = useToast()

const range = ref('This Month')

const loading = ref(false)
const error = ref('')

const patientReports = ref([])
const medicalReports = ref([])
const pharmacyReports = ref([])
const revenueReport = ref(null)

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  const [pr, mr, phr, rev] = await Promise.allSettled([
    getPatientReport(),
    getReports(),
    getPharmacyReport(),
    getRevenueReport(),
  ])
  if (pr.status === 'fulfilled') patientReports.value = toList(pr.value)
  if (mr.status === 'fulfilled') medicalReports.value = toList(mr.value)
  if (phr.status === 'fulfilled') pharmacyReports.value = toList(phr.value)
  if (rev.status === 'fulfilled') revenueReport.value = rev.value?.data ?? rev.value?.items ?? rev.value ?? null
  if (pr.status === 'rejected' && mr.status === 'rejected' && phr.status === 'rejected' && rev.status === 'rejected') {
    error.value = pr.reason?.message || 'Unable to load reports'
  }
  loading.value = false
}

onMounted(fetchAll)

const revenueSeries = () => {
  const r = revenueReport.value
  if (!r || typeof r !== 'object') return []
  return Array.isArray(r.monthly) ? r.monthly : Array.isArray(r.series) ? r.series : Array.isArray(r.data) ? r.data : []
}

const seriesValue = (m) => toNumber(m.value) || toNumber(m.total) || toNumber(m.revenue) || 0

const trend = computed(() => {
  const series = revenueSeries()
  if (!series.length) return []
  const max = Math.max(1, ...series.map(seriesValue))
  return series.map((m) => Math.round((seriesValue(m) / max) * 100))
})

const labels = computed(() => revenueSeries().map((m) => m.month || m.label || m.name || '–'))

const departments = computed(() => {
  const items = medicalReports.value
  if (!items.length) return []
  const counts = {}
  items.forEach((r) => {
    const name = r.department || r.dept || r.module || 'Other'
    counts[name] = (counts[name] || 0) + 1
  })
  const total = Math.max(1, items.length)
  const palette = ['#0284c7', '#7c3aed', '#16a34a', '#f59e0b', '#dc2626', '#0d9488']
  return Object.entries(counts)
    .slice(0, 6)
    .map(([name, count], i) => ({
      name,
      value: Math.round((count / total) * 100),
      color: palette[i % palette.length],
    }))
})

const revenueTotal = computed(() => {
  const r = revenueReport.value
  if (!r) return null
  if (r.total !== undefined && r.total !== null) return toNumber(r.total)
  const series = revenueSeries()
  return series.length ? series.reduce((sum, m) => sum + seriesValue(m), 0) : null
})

const metricCards = computed(() => [
  { id: 'patients', label: 'Patient Visits', value: patientReports.value.length || '–', icon: 'bi bi-people-fill', color: 'var(--primary)' },
  { id: 'revenue', label: 'Revenue', value: revenueTotal.value !== null ? formatCurrency(revenueTotal.value) : '–', icon: 'bi bi-currency-dollar', color: 'var(--success)' },
  { id: 'pharmacy', label: 'Pharmacy Records', value: pharmacyReports.value.length || '–', icon: 'bi bi-capsule', color: 'var(--warning)' },
  { id: 'clinical', label: 'Clinical Records', value: medicalReports.value.length || '–', icon: 'bi bi-clipboard2-pulse', color: 'var(--teal)' },
])

const quickReports = [
  { title: 'Patient Report', desc: 'Demographics & visit analytics', icon: 'bi bi-people-fill' },
  { title: 'Financial Report', desc: 'Revenue, invoices & collections', icon: 'bi bi-cash-stack' },
  { title: 'Pharmacy Report', desc: 'Inventory, sales & restocks', icon: 'bi bi-capsule' },
  { title: 'Clinical Report', desc: 'Outcomes & department metrics', icon: 'bi bi-clipboard2-pulse' },
]

const handleExport = () => {
  const total = patientReports.value.length + medicalReports.value.length + pharmacyReports.value.length
  if (!total) {
    toast.info('No report data to export')
    return
  }
  window.print()
}

const generateReport = async (title) => {
  if (loading.value) return
  loading.value = true
  try {
    let data = []
    if (title.includes('Patient')) data = toList(await getPatientReport())
    else if (title.includes('Financial')) data = toList(await getRevenueReport())
    else if (title.includes('Pharmacy')) data = toList(await getPharmacyReport())
    else data = toList(await getReports())
    if (data.length) toast.success(`${title}: ${data.length} record(s)`)
    else toast.info(`${title}: no data available yet`)
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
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
  background: linear-gradient(180deg, rgba(2, 132, 199, 0.9), rgba(2, 132, 199, 0.45));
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

.report-card:disabled {
  opacity: 0.6;
  cursor: not-allowed;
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
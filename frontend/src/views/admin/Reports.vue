<template>
  <div class="page">
    <PageHeader title="Reports" subtitle="Analytics and operational insights across the hospital.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="refresh" :disabled="loading">
          <span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-reports-card-order" />

    <!-- Date range -->
    <div class="card card-pad">
      <div class="flex items-center gap-3" style="flex-wrap: wrap">
        <div class="form-group" style="margin: 0">
          <label class="form-label" for="r-from">From</label>
          <input id="r-from" class="form-control" type="date" v-model="from" />
        </div>
        <div class="form-group" style="margin: 0">
          <label class="form-label" for="r-to">To</label>
          <input id="r-to" class="form-control" type="date" v-model="to" />
        </div>
        <button class="btn btn-outline" type="button" style="margin-top: 22px" @click="applyRange"><i class="bi bi-funnel" aria-hidden="true"></i> Apply Range</button>
      </div>
    </div>

    <LoadingState v-if="loading" text="Generating reports…" :rows="4" />

    <template v-else>
      <!-- Revenue chart -->
      <div class="card card-pad">
        <h3 class="card-title">Revenue Over Time</h3>
        <div class="chart-wrap">
          <canvas ref="chartEl"></canvas>
        </div>
      </div>

      <!-- Patient report -->
      <div class="card card-pad">
        <div class="flex items-center justify-between" style="margin-bottom: 0.85rem">
          <h3 class="card-title" style="margin: 0">Patients</h3>
          <button class="btn btn-outline btn-sm" type="button" @click="exportTable('patients')"><i class="bi bi-download" aria-hidden="true"></i> Export</button>
        </div>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Patient ID</th>
                <th>Status</th>
                <th class="text-right">Appointments</th>
                <th class="text-right">Total Billed</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in patientReport" :key="p.id">
                <td data-label="Patient"><span class="strong">{{ p.name || '—' }}</span></td>
                <td data-label="Patient ID"><span class="muted">{{ p.patient_number || `#${p.id}` }}</span></td>
                <td data-label="Status"><StatusBadge :status="statusLabel(p.status)" /></td>
                <td data-label="Appointments" class="text-right">{{ p.appointments_count ?? 0 }}</td>
                <td data-label="Total Billed" class="text-right">{{ formatCurrency(p.total_billed) }}</td>
              </tr>
              <tr v-if="patientReport.length === 0">
                <td colspan="5">
                  <EmptyState icon="bi bi-people" title="No patient data" message="No records match the selected range." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Sales report -->
      <div class="card card-pad">
        <div class="flex items-center justify-between" style="margin-bottom: 0.85rem">
          <h3 class="card-title" style="margin: 0">Pharmacy Sales</h3>
          <button class="btn btn-outline btn-sm" type="button" @click="exportTable('sales')"><i class="bi bi-download" aria-hidden="true"></i> Export</button>
        </div>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Medicine</th>
                <th class="text-right">Qty Sold</th>
                <th class="text-right">Revenue</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in salesReport" :key="row.medicine_id || row.id">
                <td data-label="Medicine"><span class="strong">{{ row.medicine_name || row.name || '—' }}</span></td>
                <td data-label="Qty Sold" class="text-right">{{ row.quantity ?? row.total_quantity ?? 0 }}</td>
                <td data-label="Revenue" class="text-right">{{ formatCurrency(row.revenue ?? row.total_revenue) }}</td>
              </tr>
              <tr v-if="salesReport.length === 0">
                <td colspan="3">
                  <EmptyState icon="bi bi-cart" title="No sales data" message="No sales match the selected range." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import { useToast } from 'vue-toastification'
import { reportService } from '../../services/reportService'
import { formatCurrency } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const today = new Date()
const to = ref(today.toISOString().slice(0, 10))
const from = ref(new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10))

const loading = ref(false)
const summary = ref({})
const patientReport = ref([])
const salesReport = ref([])
const revenueSeries = ref([])
const revenueLabels = ref([])

const chartEl = ref(null)
let chart = null

const load = async () => {
  loading.value = true
  const params = { from: from.value, to: to.value }
  try {
    const [summaryRes, patientRes, revenueRes, salesRes] = await Promise.all([
      reportService.getSummary(),
      reportService.getPatientReport(params),
      reportService.getRevenueReport(params),
      reportService.getSalesReport(params),
    ])
    summary.value = summaryRes?.data ?? summaryRes ?? {}
    patientReport.value = (patientRes?.data?.data ?? patientRes?.data ?? [])
    salesReport.value = (salesRes?.data?.data ?? salesRes?.data ?? [])

    const rev = revenueRes?.data ?? revenueRes ?? {}
    const labels = rev.labels || Object.keys(rev.daily || {})
    const values = rev.values || Object.values(rev.daily || {})
    revenueLabels.value = labels.map((l) => String(l).slice(0, 10))
    revenueSeries.value = values
    renderChart()
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

const applyRange = () => {
  if (from.value && to.value && from.value > to.value) {
    toast.error('From date must be before To date')
    return
  }
  load()
}

const refresh = () => load()

async function renderChart() {
  await nextTick()
  if (chart) {
    chart.destroy()
    chart = null
  }
  if (!chartEl.value) return
  const { Chart, registerables } = await import('chart.js/auto')
  const chartModule = Chart.default ?? Chart
  const registry = chartModule.registry
  registerables.forEach((r) => registry.register(r))

  chart = new chartModule(chartEl.value.getContext('2d'), {
    type: 'line',
    data: {
      labels: revenueLabels.value,
      datasets: [
        {
          label: 'Revenue',
          data: revenueSeries.value,
          borderColor: '#2a7de1',
          backgroundColor: 'rgba(42, 125, 225, 0.12)',
          fill: true,
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => formatCurrency(ctx.parsed.y) } },
      },
      scales: {
        y: { ticks: { callback: (v) => formatCurrency(v) } },
      },
    },
  })
}

const exportTable = (kind) => {
  const rows = kind === 'patients' ? patientReport.value : salesReport.value
  if (!rows.length) {
    toast.info('Nothing to export')
    return
  }
  const header = kind === 'patients' ? ['Name', 'ID', 'Status', 'Appointments', 'Total Billed'] : ['Medicine', 'Quantity', 'Revenue']
  const csv = [
    header.join(','),
    ...rows.map((r) =>
      kind === 'patients'
        ? [r.name, r.patient_number || r.id, r.status, r.appointments_count ?? 0, r.total_billed ?? 0].join(',')
        : [r.medicine_name || r.name, r.quantity ?? r.total_quantity ?? 0, r.revenue ?? r.total_revenue ?? 0].join(',')
    ),
  ].join('\n')
  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${kind}-report-${to.value}.csv`
  a.click()
  URL.revokeObjectURL(url)
  toast.success(`${kind === 'patients' ? 'Patients' : 'Sales'} report exported`)
}

onMounted(load)
onBeforeUnmount(() => {
  if (chart) chart.destroy()
})

const metricCards = computed(() => [
  { id: 'total-patients', label: 'Total Patients', value: summary.value.total_patients ?? 0, icon: 'bi bi-people', color: 'var(--primary)' },
  { id: 'revenue', label: 'Revenue', value: formatCurrency(summary.value.total_revenue ?? summary.value.revenue ?? 0), icon: 'bi bi-cash-stack', color: 'var(--success)' },
  { id: 'appointments', label: 'Appointments', value: summary.value.total_appointments ?? 0, icon: 'bi bi-calendar-check', color: 'var(--purple)' },
  { id: 'avg-ticket', label: 'Avg. Ticket', value: formatCurrency(summary.value.avg_invoice ?? 0), icon: 'bi bi-receipt', color: 'var(--warning)' },
])
</script>

<style scoped>
.chart-wrap {
  position: relative;
  height: 320px;
}

.card-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-strong);
  margin-bottom: 0.85rem;
}
</style>
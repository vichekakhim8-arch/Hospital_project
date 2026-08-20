<template>
  <div class="page-dashboard">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="exportDashboard">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="goToPatients">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          New Patient
        </button>
      </template>
    </DashboardHeader>

    <LoadingState v-if="loading" :rows="6" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchDashboard" />

    <template v-else>
      <DraggableStatGrid
        v-if="stats.length"
        :cards="stats"
        storage-key="admin-dashboard-card-order"
      />
      <EmptyState
        v-else
        icon="bi bi-graph-up"
        title="No metrics available"
        message="No dashboard metrics were returned by the API."
      />

      <section class="panel-grid top-grid">
        <div class="panel-card chart-panel">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Patient flow</p>
              <h2>Appointments overview</h2>
            </div>
            <span class="pill neutral">{{ selectedRange }}</span>
          </div>
          <div v-if="appointmentSeries.labels.length && appointmentSeries.values.length" class="chart-box">
            <canvas ref="lineChartRef" aria-label="Appointments overview chart" role="img"></canvas>
          </div>
          <div v-else class="empty-state">
            <i class="bi bi-graph-down" aria-hidden="true"></i>
            <p>No appointment trends for this period.</p>
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Today</p>
              <h2>Upcoming visits</h2>
            </div>
            <button class="mini-link" type="button" @click="goTo('appointments')">View all</button>
          </div>

          <div class="visit-list">
            <div v-for="visit in upcomingAppointments" :key="visit.id" class="visit-item">
              <div class="visit-avatar" :style="{ background: visit.color }">{{ visit.initials }}</div>
              <div class="visit-meta">
                <strong>{{ visit.patient }}</strong>
                <span>{{ visit.doctor }} · {{ visit.time }}</span>
              </div>
              <StatusBadge :status="visit.status" />
            </div>
            <div v-if="!upcomingAppointments.length" class="empty-state">
              <i class="bi bi-calendar-check" aria-hidden="true"></i>
              <p>No appointments scheduled.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="panel-grid middle-grid">
        <div class="panel-card">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Distribution</p>
              <h2>Appointments by department</h2>
            </div>
          </div>
          <div v-if="deptDist.values.length" class="donut-wrap">
            <canvas ref="doughnutChartRef" aria-label="Appointments by department chart" role="img"></canvas>
          </div>
          <div v-else class="empty-state">
            <i class="bi bi-pie-chart" aria-hidden="true"></i>
            <p>No department distribution data available.</p>
          </div>
        </div>

        <div class="panel-card">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Staff</p>
              <h2>Doctor availability</h2>
            </div>
            <button class="mini-link" type="button">Schedule</button>
          </div>

          <div class="doctor-list">
            <div v-for="doctor in doctors" :key="doctor.name" class="doctor-row">
              <div class="doctor-badge" :style="{ background: doctor.color }">{{ doctor.initials }}</div>
              <div class="doctor-info">
                <strong>{{ doctor.name }}</strong>
                <span>{{ doctor.specialty }}</span>
              </div>
              <StatusBadge :status="doctor.status" />
            </div>
            <div v-if="!doctors.length" class="empty-state">
              <i class="bi bi-person-badge" aria-hidden="true"></i>
              <p>No doctors available.</p>
            </div>
          </div>
        </div>
      </section>

      <section class="panel-grid expense-grid">
        <div class="panel-card activity-panel">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Live feed</p>
              <h2>Recent activities</h2>
            </div>
            <button class="mini-link" type="button">View all</button>
          </div>

          <div v-if="recentActivities.length" class="activity-table-wrap">
            <table class="data-table responsive">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Activity</th>
                  <th>Department</th>
                  <th>Time</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="activity in recentActivities" :key="activity.id">
                  <td data-label="Patient">
                    <span class="patient-name">{{ activity.patient }}</span>
                  </td>
                  <td data-label="Activity">{{ activity.activity }}</td>
                  <td data-label="Department">{{ activity.department }}</td>
                  <td data-label="Time">{{ activity.time }}</td>
                  <td data-label="Status">
                    <StatusBadge :status="activity.status" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="empty-state">
            <i class="bi bi-activity" aria-hidden="true"></i>
            <p>No recent activity.</p>
          </div>
        </div>

        <div class="panel-card action-panel">
          <div class="panel-head">
            <div>
              <p class="panel-kicker">Quick actions</p>
              <h2>Operations</h2>
            </div>
          </div>

          <div class="quick-actions">
            <button v-for="action in quickActions" :key="action.label" class="action-card" type="button" @click="goTo(action.path)">
              <span class="action-icon" :style="{ background: action.color }">
                <i :class="action.icon" aria-hidden="true"></i>
              </span>
              <span>{{ action.label }}</span>
            </button>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel, getInitials } from '../../utils/formatters'
import { getAdminDashboard } from '../../services/dashboardService'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const router = useRouter()
const auth = useAuthStore()
const toast = useToast()

const selectedRange = ref('This Month')
const loading = ref(false)
const error = ref('')
const dashboard = ref({})

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Hospital operations overview — ${getTodayLabel()}`)

const palette = ['#dbeafe', '#fef3c7', '#dcfce7', '#ede9fe', '#fce7f3', '#e0f2fe']
const chartColors = ['#0284c7', '#0d9488', '#38bdf8', '#2dd4bf', '#64748b', '#94a3b8']

const toArray = (v) => (Array.isArray(v) ? v : [])

const periodParam = computed(() => {
  const map = {
    Today: 'today',
    Yesterday: 'yesterday',
    'This Month': 'month',
    'Last Month': 'last_month',
    'This Year': 'year',
    'Last Year': 'last_year',
  }
  return map[selectedRange.value] || 'month'
})

async function fetchDashboard() {
  loading.value = true
  error.value = ''
  try {
    const res = await getAdminDashboard({ period: periodParam.value })
    const data = res && typeof res === 'object' ? (res.data ?? res) : {}
    dashboard.value = data && typeof data === 'object' ? data : {}
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

const stats = computed(() => {
  const raw = dashboard.value.stats ?? dashboard.value.metrics ?? []
  return toArray(raw).map((s, i) => ({
    id: s.id ?? `stat-${i}`,
    label: s.label ?? s.title ?? '–',
    value: s.value ?? '–',
    icon: s.icon ?? 'bi bi-graph-up',
    color: s.color ?? '#0284c7',
    group: s.group ?? '',
    change: s.change != null && s.change !== '' ? String(s.change) : '',
    trend: s.trend ?? 'up',
  }))
})

const appointmentSeries = computed(() => {
  const raw = dashboard.value.appointments ?? dashboard.value.series ?? {}
  return {
    labels: toArray(raw?.labels ?? dashboard.value.chartLabels),
    values: toArray(raw?.values ?? dashboard.value.chartValues),
  }
})

const deptDist = computed(() => {
  const raw = dashboard.value.departmentDistribution ?? dashboard.value.deptSplit
  if (Array.isArray(raw)) {
    return { labels: toArray(dashboard.value.departmentLabels), values: raw }
  }
  const obj = raw && typeof raw === 'object' ? raw : {}
  return {
    labels: toArray(obj.labels ?? dashboard.value.departmentLabels),
    values: toArray(obj.values),
  }
})

const upcomingAppointments = computed(() =>
  toArray(dashboard.value.upcoming ?? dashboard.value.upcomingAppointments).map((a, i) => ({
    id: a.id ?? i,
    patient: a.patient_name ?? a.patient ?? '–',
    doctor: a.doctor_name ?? a.doctor ?? '–',
    time: a.time ?? a.scheduled_time ?? '–',
    status: a.status ?? 'pending',
    initials: getInitials(a.patient_name ?? a.patient),
    color: palette[i % palette.length],
  }))
)

const doctors = computed(() =>
  toArray(dashboard.value.doctors).map((d, i) => {
    const available = d.available ?? d.is_available
    const status = d.status ?? (available === false ? 'busy' : 'available')
    return {
      name: d.name ?? '–',
      specialty: d.specialty ?? d.department ?? '–',
      initials: getInitials(d.name),
      color: palette[i % palette.length],
      status: String(status).toLowerCase(),
    }
  })
)

const recentActivities = computed(() =>
  toArray(dashboard.value.activities ?? dashboard.value.recentActivities).map((a, i) => ({
    id: a.id ?? i,
    patient: a.patient_name ?? a.patient ?? '–',
    activity: a.activity ?? a.description ?? '–',
    department: a.department ?? '–',
    time: a.time ?? a.created_at ?? '–',
    status: a.status ?? 'pending',
  }))
)

const quickActions = [
  { label: 'Add patient', icon: 'bi bi-person-plus-fill', color: '#dbeafe', path: '/admin/patients' },
  { label: 'Book visit', icon: 'bi bi-calendar-event', color: '#dcfce7', path: '/admin/appointments' },
  { label: 'Lab request', icon: 'bi bi-file-earmark-medical', color: '#fef3c7', path: '/admin/laboratory' },
  { label: 'Billing', icon: 'bi bi-receipt', color: '#ede9fe', path: '/admin/billing' },
]

const exportDashboard = () => {
  toast.info('Dashboard export is being prepared…')
}

const goTo = (section) => {
  router.push(`/admin/${section}`)
}
const goToPatients = () => router.push('/admin/patients')

const lineChartRef = ref(null)
const doughnutChartRef = ref(null)
let lineChart = null
let doughnutChart = null
let ChartLib = null

const getChartLib = async () => {
  if (!ChartLib) {
    const mod = await import('chart.js/auto')
    ChartLib = mod.Chart || mod.default
  }
  return ChartLib
}

const renderCharts = async () => {
  const Chart = await getChartLib()

  if (lineChart) {
    lineChart.destroy()
    lineChart = null
  }
  if (doughnutChart) {
    doughnutChart.destroy()
    doughnutChart = null
  }

  if (lineChartRef.value && appointmentSeries.value.values.length) {
    lineChart = new Chart(lineChartRef.value, {
      type: 'line',
      data: {
        labels: appointmentSeries.value.labels,
        datasets: [
          {
            label: 'Appointments',
            data: appointmentSeries.value.values,
            borderColor: '#0284c7',
            backgroundColor: 'rgba(2, 132, 199, 0.08)',
            fill: true,
            tension: 0.4,
            borderWidth: 2.5,
            pointRadius: 3,
            pointBackgroundColor: '#0284c7',
            pointHoverRadius: 5,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            padding: 10,
            cornerRadius: 8,
            titleFont: { family: 'Inter', size: 12, weight: '600' },
            bodyFont: { family: 'Inter', size: 12 },
          },
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { family: 'Inter', size: 11 }, color: '#94a3b8' },
          },
          y: {
            beginAtZero: true,
            grid: { color: 'rgba(148, 163, 184, 0.15)' },
            ticks: { font: { family: 'Inter', size: 11 }, color: '#94a3b8' },
          },
        },
      },
    })
  }

  if (doughnutChartRef.value && deptDist.value.values.length) {
    doughnutChart = new Chart(doughnutChartRef.value, {
      type: 'doughnut',
      data: {
        labels: deptDist.value.labels,
        datasets: [
          {
            data: deptDist.value.values,
            backgroundColor: deptDist.value.labels.length ? chartColors : chartColors.slice(0, deptDist.value.values.length),
            borderWidth: 2,
            borderColor: '#ffffff',
            hoverOffset: 6,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '68%',
        plugins: {
          legend: {
            position: 'right',
            labels: {
              font: { family: 'Inter', size: 11.5 },
              color: '#475569',
              padding: 10,
              usePointStyle: true,
              pointStyle: 'circle',
            },
          },
          tooltip: {
            backgroundColor: 'rgba(15, 23, 42, 0.9)',
            padding: 10,
            cornerRadius: 8,
            bodyFont: { family: 'Inter', size: 12 },
          },
        },
      },
    })
  }
}

watch(dashboard, async () => {
  await nextTick()
  renderCharts()
})

watch(selectedRange, fetchDashboard)

onMounted(() => {
  fetchDashboard()
  renderCharts()
})

onBeforeUnmount(() => {
  if (lineChart) lineChart.destroy()
  if (doughnutChart) doughnutChart.destroy()
})
</script>

<style scoped>
.page-dashboard {
  max-width: 1440px;
  margin: 0 auto;
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.panel-kicker {
  margin: 0 0 2px;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-size: 10.5px;
  font-weight: 700;
  color: var(--primary);
}

.panel-grid {
  display: grid;
  grid-template-columns: 1.5fr 1fr;
  gap: 1rem;
  margin-bottom: 1rem;
}

.panel-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  padding: 1rem 1.25rem;
  transition: box-shadow var(--transition), border-color var(--transition);
}

.panel-card:hover {
  box-shadow: var(--shadow);
}

.panel-head {
  margin-bottom: 0.9rem;
}

.panel-head h2 {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
}

.pill {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 50px;
  font-size: 11.5px;
  font-weight: 600;
}

.pill.neutral {
  background: var(--gray-100);
  color: var(--text-secondary);
}

.mini-link {
  background: transparent;
  border: 0;
  color: var(--primary);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 6px;
}

.mini-link:hover {
  background: var(--primary-soft);
}

.chart-box {
  height: 240px;
  position: relative;
}

.donut-wrap {
  height: 230px;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
}

.visit-list,
.doctor-list {
  display: flex;
  flex-direction: column;
}

.visit-item,
.doctor-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0.25rem;
  border-bottom: 1px solid var(--gray-100);
}

.visit-item:last-child,
.doctor-row:last-child {
  border-bottom: 0;
}

.visit-avatar,
.doctor-badge {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 11.5px;
  font-weight: 700;
  color: var(--gray-900);
  flex-shrink: 0;
}

.visit-meta,
.doctor-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.visit-meta strong,
.doctor-info strong {
  color: var(--text-strong);
  font-size: 14px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.visit-meta span,
.doctor-info span {
  color: var(--text-secondary);
  font-size: 12.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.activity-table-wrap {
  overflow-x: auto;
}

.patient-name {
  color: var(--text-strong);
  font-weight: 600;
}

.quick-actions {
  display: grid;
  grid-template-columns: repeat(2, minmax(110px, 1fr));
  gap: 0.7rem;
}

.action-card {
  border: 1px solid var(--border);
  background: var(--surface-2);
  border-radius: var(--radius);
  padding: 0.85rem 0.7rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.55rem;
  color: var(--text-strong);
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
  transition: all var(--transition);
}

.action-card:hover {
  border-color: var(--primary-soft-2);
  background: var(--surface);
  box-shadow: var(--shadow);
  transform: translateY(-1px);
}

.action-icon {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 1.05rem;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.4rem;
  padding: 1.5rem 1rem;
  text-align: center;
  color: var(--text-muted);
  font-size: 13px;
}

.empty-state i {
  font-size: 1.5rem;
  color: var(--text-muted);
}

.empty-state p {
  margin: 0;
}

@media (max-width: 1024px) {
  .panel-grid,
  .middle-grid,
  .expense-grid,
  .top-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .chart-box {
    height: 200px;
  }

  .quick-actions {
    grid-template-columns: 1fr 1fr;
  }
}
</style>
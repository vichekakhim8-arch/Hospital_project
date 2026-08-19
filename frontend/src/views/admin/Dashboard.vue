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

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="admin-dashboard-view"
    />

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="admin-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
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
        <div class="chart-box">
          <canvas ref="lineChartRef" aria-label="Appointments overview chart" role="img"></canvas>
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
        <div class="donut-wrap">
          <canvas ref="doughnutChartRef" aria-label="Appointments by department chart" role="img"></canvas>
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
            <StatusBadge :status="doctor.available ? 'Available' : 'Busy'" />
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

        <div class="activity-table-wrap">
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
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'

const router = useRouter()
const auth = useAuthStore()

const selectedRange = ref('This Week')

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Hospital operations overview — ${getTodayLabel()}`)

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const categories = computed(() => {
  const groups = [...new Set(metricCards.value.map((card) => card.group).filter(Boolean))]
  return ['All', ...groups]
})

const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const exportDashboard = () => {
  /* Placeholder export — wire to a real CSV/PDF export when the API exists. */
}

const dashboardData = {
  Today: {
    stats: [
      { label: 'Patients today', value: '286', icon: 'bi bi-people-fill', color: '#2563eb', trend: 12, group: 'Patients' },
      { label: 'Appointments', value: '42', icon: 'bi bi-calendar-check', color: '#10b981', trend: 8, group: 'Appointments' },
      { label: 'Emergency cases', value: '7', icon: 'bi bi-heart-pulse-fill', color: '#ef4444', trend: -2, group: 'Operations' },
      { label: 'Revenue', value: '$18.4K', icon: 'bi bi-currency-dollar', color: '#f59e0b', trend: 15, group: 'Revenue' },
    ],
    series: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: [52, 68, 49, 80, 72, 58, 65] },
    deptSplit: [28, 22, 18, 14, 10, 8],
  },
  'This Week': {
    stats: [
      { label: 'Total patients', value: '1,284', icon: 'bi bi-people-fill', color: '#2563eb', trend: 18, group: 'Patients' },
      { label: 'Appointments', value: '264', icon: 'bi bi-calendar-check', color: '#10b981', trend: 12, group: 'Appointments' },
      { label: 'Doctors active', value: '42', icon: 'bi bi-person-badge', color: '#8b5cf6', trend: 6, group: 'Operations' },
      { label: 'Revenue', value: '$24.8K', icon: 'bi bi-currency-dollar', color: '#f59e0b', trend: 16, group: 'Revenue' },
    ],
    series: { labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], values: [62, 78, 58, 90, 76, 44, 36] },
    deptSplit: [30, 24, 16, 12, 10, 8],
  },
  'This Month': {
    stats: [
      { label: 'Total patients', value: '5,420', icon: 'bi bi-people-fill', color: '#2563eb', trend: 22, group: 'Patients' },
      { label: 'Appointments', value: '1,120', icon: 'bi bi-calendar-check', color: '#10b981', trend: 18, group: 'Appointments' },
      { label: 'Surgeries', value: '86', icon: 'bi bi-scissors', color: '#8b5cf6', trend: 9, group: 'Operations' },
      { label: 'Revenue', value: '$96.4K', icon: 'bi bi-currency-dollar', color: '#f59e0b', trend: 20, group: 'Revenue' },
    ],
    series: { labels: ['W1', 'W2', 'W3', 'W4', 'W5'], values: [54, 67, 76, 92, 68] },
    deptSplit: [32, 26, 15, 12, 9, 6],
  },
}

const deptLabels = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Radiology', 'Oncology']
const deptColors = ['#2563eb', '#8b5cf6', '#10b981', '#f59e0b', '#3b82f6', '#ef4444']

const stats = computed(() => dashboardData[selectedRange.value].stats)

const metricCards = computed(() =>
  stats.value.map((stat) => ({
    id: stat.label.toLowerCase().replace(/\s+/g, '-'),
    label: stat.label,
    value: stat.value,
    icon: stat.icon,
    color: stat.color,
    group: stat.group,
    change: stat.trend !== null ? `${Math.abs(stat.trend)}% vs last ${getTrendPeriodText()}` : '',
    trend: stat.trend >= 0 ? 'up' : 'down',
  }))
)

const getTrendPeriodText = () => {
  const range = selectedRange.value.toLowerCase()
  if (range === 'today') return 'day'
  if (range === 'this week') return 'week'
  return 'month'
}

const upcomingAppointments = [
  { id: 1, patient: 'Sarah Johnson', doctor: 'Dr. Patel', time: '09:30 AM', status: 'Confirmed', color: '#dbeafe', initials: 'SJ' },
  { id: 2, patient: 'Michael Chen', doctor: 'Dr. Ahmed', time: '10:15 AM', status: 'Pending', color: '#fef3c7', initials: 'MC' },
  { id: 3, patient: 'Emma Brooks', doctor: 'Dr. Lee', time: '11:00 AM', status: 'Admitted', color: '#dcfce7', initials: 'EB' },
  { id: 4, patient: 'Robert Grant', doctor: 'Dr. Wong', time: '01:45 PM', status: 'Completed', color: '#ede9fe', initials: 'RG' },
]

const doctors = [
  { name: 'Dr. Nina Patel', specialty: 'Cardiology', available: true, color: '#dbeafe', initials: 'NP' },
  { name: 'Dr. Omar Ali', specialty: 'Neurology', available: false, color: '#fce7f3', initials: 'OA' },
  { name: 'Dr. Maya Chen', specialty: 'Pediatrics', available: true, color: '#dcfce7', initials: 'MC' },
  { name: 'Dr. Lucas Reed', specialty: 'Orthopedics', available: false, color: '#fef3c7', initials: 'LR' },
]

const recentActivities = [
  { id: 1, patient: 'Sarah Johnson', activity: 'Check-up completed', department: 'Cardiology', time: '10 min ago', status: 'Completed' },
  { id: 2, patient: 'Michael Chen', activity: 'Admitted to ward', department: 'Neurology', time: '25 min ago', status: 'Admitted' },
  { id: 3, patient: 'Emily Davis', activity: 'Lab results ready', department: 'Laboratory', time: '1 hour ago', status: 'Pending' },
  { id: 4, patient: 'Robert Wilson', activity: 'Prescription refilled', department: 'Pharmacy', time: '2 hours ago', status: 'Completed' },
  { id: 5, patient: 'Amanda Lee', activity: 'Scheduled for surgery', department: 'Orthopedics', time: '3 hours ago', status: 'Confirmed' },
]

const quickActions = [
  { label: 'Add patient', icon: 'bi bi-person-plus-fill', color: '#dbeafe', path: '/admin/patients' },
  { label: 'Book visit', icon: 'bi bi-calendar-event', color: '#dcfce7', path: '/admin/appointments' },
  { label: 'Lab request', icon: 'bi bi-flask', color: '#fef3c7', path: '/admin/laboratory' },
  { label: 'Billing', icon: 'bi bi-receipt', color: '#ede9fe', path: '/admin/billing' },
]

const goTo = (section) => {
  router.push(`/admin/${section}`)
}
const goToPatients = () => router.push('/admin/patients')

// ── Charts ──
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
  const data = dashboardData[selectedRange.value]

  if (lineChartRef.value) {
    if (lineChart) lineChart.destroy()
    lineChart = new Chart(lineChartRef.value, {
      type: 'line',
      data: {
        labels: data.series.labels,
        datasets: [
          {
            label: 'Appointments',
            data: data.series.values,
            borderColor: '#2563eb',
            backgroundColor: 'rgba(37, 99, 235, 0.08)',
            fill: true,
            tension: 0.4,
            borderWidth: 2.5,
            pointRadius: 3,
            pointBackgroundColor: '#2563eb',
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

  if (doughnutChartRef.value) {
    if (doughnutChart) doughnutChart.destroy()
    doughnutChart = new Chart(doughnutChartRef.value, {
      type: 'doughnut',
      data: {
        labels: deptLabels,
        datasets: [
          {
            data: data.deptSplit,
            backgroundColor: deptColors,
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

watch(selectedRange, () => renderCharts())

onMounted(() => {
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

/* Charts */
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

/* Lists */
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
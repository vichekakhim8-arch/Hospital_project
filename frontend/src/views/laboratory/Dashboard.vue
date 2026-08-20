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
        <router-link class="btn btn-primary" to="/admin/laboratory/requests">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          New Request
        </router-link>
      </template>
    </DashboardHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="laboratory-dashboard-card-order" />

      <div class="split-2">
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Sample processing</h3>
              <span class="sub">Current workload</span>
            </div>
          </div>
          <div v-if="processing.length" class="process-list">
            <div v-for="item in processing" :key="item.id" class="process-item">
              <div class="process-meta">
                <strong>{{ item.name }}</strong>
                <small>{{ item.sample }} samples</small>
              </div>
              <div class="progress-wrap">
                <div class="progress-bar" :style="{ width: item.progress + '%', background: item.color }"></div>
              </div>
              <span class="progress-value">{{ item.progress }}%</span>
            </div>
          </div>
          <div v-else class="empty-pad"><EmptyState icon="bi bi-box-seam" title="No workload" message="Processing groups will appear once requests are received." /></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h3>Urgent requests</h3>
              <span class="sub">Priority queue</span>
            </div>
          </div>
          <div v-if="urgentRequests.length" class="alert-list">
            <div v-for="request in urgentRequests" :key="request.id" class="alert-item">
              <div class="alert-icon" :style="{ background: request.color }">
                <i :class="request.icon" aria-hidden="true"></i>
              </div>
              <div class="alert-info">
                <strong>{{ request.patient }}</strong>
                <small>{{ request.test }} &middot; {{ formatTime(request.time) }}</small>
              </div>
              <span class="badge" :class="priorityClass(request.priority)">{{ request.priority }}</span>
            </div>
          </div>
          <div v-else class="empty-pad"><EmptyState icon="bi bi-bell" title="No urgent requests" message="Urgent or critical requests will appear here." /></div>
        </div>
      </div>

      <div class="split-2 mt-3">
        <div class="card">
          <div class="card-head">
            <div>
              <h3>Requests by day</h3>
              <span class="sub">Volume per weekday</span>
            </div>
          </div>
          <div v-if="turnaround.length" class="bar-chart">
            <div v-for="row in turnaround" :key="row.label" class="bar-group">
              <div class="track">
                <div class="bar" :style="{ height: row.value + '%', background: row.color }"></div>
              </div>
              <span>{{ row.label }}</span>
            </div>
          </div>
          <div v-else class="empty-pad"><EmptyState icon="bi bi-bar-chart" title="No data" message="Request volume by day will appear here." /></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div>
              <h3>Latest results</h3>
              <span class="sub">Most recent entries</span>
            </div>
          </div>
          <ul v-if="latestResults.length" class="task-list">
            <li v-for="result in latestResults" :key="result.id">
              <div class="result-ic"><i class="bi bi-clipboard2-pulse" aria-hidden="true"></i></div>
              <div class="result-info">
                <span>{{ result.patient }}</span>
                <small>{{ result.test || result.name }}</small>
              </div>
              <span class="badge" :class="badgeClass(result.status)">{{ result.status }}</span>
            </li>
          </ul>
          <div v-else class="empty-pad"><EmptyState icon="bi bi-clipboard2-check" title="No results" message="Completed results will appear here." /></div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel, toNumber, getInitials } from '../../utils/formatters.js'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getLaboratoryDashboard } from '../../services/dashboardService'
import { getRequests, getResults, getTests } from '../../services/laboratoryService'

const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Clinical analytics and workload overview — ${getTodayLabel()}`)

const selectedRange = ref('This Month')

const loading = ref(false)
const error = ref('')
const stats = ref({})
const requests = ref([])
const results = ref([])
const tests = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    const dashRes = await getLaboratoryDashboard()
    stats.value = dashRes?.stats ?? dashRes?.data?.stats ?? dashRes ?? {}
    requests.value = toList(dashRes?.requests ?? (await getRequests()))
    results.value = toList(dashRes?.results ?? (await getResults()))
    tests.value = toList(await getTests())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const pendingCount = computed(() => requests.value.filter((r) => ['pending', 'collected', 'processing'].includes(String(r.status).toLowerCase())).length)
const criticalCount = computed(() => requests.value.filter((r) => ['critical', 'urgent', 'high'].includes(String(r.priority).toLowerCase())).length)

const metricCards = computed(() => [
  { id: 'new-requests', label: 'Requests', value: requests.value.length, icon: 'bi bi-file-earmark-medical', color: '#0284c7', group: 'Requests' },
  { id: 'completed-tests', label: 'Completed', value: results.value.length, icon: 'bi bi-check2-circle', color: '#16a34a', group: 'Results' },
  { id: 'pending-review', label: 'Pending', value: pendingCount.value, icon: 'bi bi-hourglass-split', color: '#f59e0b', group: 'Requests' },
  { id: 'critical-alerts', label: 'Critical alerts', value: criticalCount.value, icon: 'bi bi-exclamation-diamond-fill', color: '#dc2626', group: 'Alerts' },
])

const groupByTest = computed(() => {
  const map = {}
  requests.value.forEach((r) => {
    const key = r.test_name ?? r.test?.name ?? r.test ?? 'General'
    map[key] = map[key] || { total: 0, done: 0 }
    map[key].total++
    if (['completed', 'result', 'reported', 'done'].includes(String(r.status).toLowerCase())) map[key].done++
  })
  return Object.entries(map).map(([name, v]) => ({ name, total: v.total, done: v.done }))
})

const processing = computed(() => {
  const colors = ['#0284c7', '#0d9488', '#38bdf8', '#64748b', '#7c3aed']
  return groupByTest.value.slice(0, 4).map((g, idx) => ({
    id: idx + 1,
    name: g.name,
    sample: g.total,
    progress: g.total ? Math.round((g.done / g.total) * 100) : 0,
    color: colors[idx % colors.length],
  }))
})

const urgentRequests = computed(() =>
  requests.value
    .filter((r) => ['critical', 'urgent', 'high'].includes(String(r.priority).toLowerCase()))
    .slice(0, 5)
    .map((r) => ({
      id: r.id,
      patient: r.patient,
      test: r.test_name ?? r.test?.name ?? r.test ?? 'Test',
      time: r.created_at ?? r.date,
      priority: String(r.priority).toLowerCase() === 'critical' ? 'Critical' : String(r.priority).toLowerCase() === 'high' ? 'High' : 'Medium',
      icon: String(r.priority).toLowerCase() === 'critical' ? 'bi bi-droplet-half' : 'bi bi-clipboard2-pulse',
      color: String(r.priority).toLowerCase() === 'critical' ? '#fee2e2' : '#fef3c7',
    }))
)

const turnaround = computed(() => {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  const counts = days.map(() => 0)
  requests.value.forEach((r) => {
    const d = r.created_at ?? r.date ? new Date(r.created_at ?? r.date) : null
    if (d && !isNaN(d)) {
      const idx = (d.getDay() + 6) % 7
      counts[idx]++
    }
  })
  const max = Math.max(1, ...counts)
  const colors = ['#0284c7', '#0d9488']
  return days.map((label, idx) => ({
    label,
    value: counts[idx] ? Math.max(8, Math.round((counts[idx] / max) * 100)) : 0,
    color: colors[idx % 2],
  }))
})

const latestResults = computed(() =>
  results.value.slice(0, 5).map((r) => ({
    id: r.id,
    patient: r.patient ?? r.patient_name ?? '—',
    test: r.test_name ?? r.test?.name ?? r.name ?? '—',
    status: String(r.status || 'completed').toLowerCase() === 'completed' ? 'Completed' : r.status || '—',
  }))
)

const priorityClass = (p) => ({
  Critical: 'badge-danger',
  High: 'badge-warning',
  Medium: 'badge-info',
  Low: 'badge-success',
}[p] || 'badge-muted')

const badgeClass = (s) => (String(s).toLowerCase() === 'completed' ? 'badge-success' : 'badge-info')

const formatTime = (d) => {
  if (!d) return ''
  const date = new Date(d)
  if (isNaN(date)) return String(d)
  return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
}

const handleExport = () => window.print()
</script>

<style scoped>
.process-list,
.alert-list {
  padding: 1rem 1.25rem 1.2rem;
}

.process-list {
  display: grid;
  gap: 0.9rem;
}

.process-item {
  display: grid;
  grid-template-columns: 1fr 1.4fr auto;
  gap: 0.8rem;
  align-items: center;
}

.process-meta {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.process-meta strong {
  color: var(--text-strong);
  font-size: 13.5px;
}

.process-meta small {
  color: var(--text-muted);
  font-size: 12px;
}

.progress-wrap {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: var(--gray-100);
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: inherit;
}

.progress-value {
  font-size: 12px;
  font-weight: 700;
  color: var(--text-strong);
}

.alert-list {
  display: grid;
  gap: 0.6rem;
}

.alert-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.8rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.alert-icon {
  width: 36px;
  height: 36px;
  min-width: 36px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.95rem;
  color: var(--text-strong);
}

.alert-info {
  flex: 1;
  min-width: 0;
}

.alert-info strong {
  display: block;
  color: var(--text-strong);
  font-size: 13.5px;
}

.alert-info small {
  display: block;
  color: var(--text-muted);
  font-size: 12px;
}

.bar-chart {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.7rem;
  align-items: end;
  min-height: 190px;
  padding: 1.25rem;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: end;
  gap: 0.45rem;
  height: 100%;
}

.track {
  width: 100%;
  height: 150px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: var(--surface-2);
  border-radius: var(--radius-sm);
  padding: 0.4rem;
}

.bar {
  width: 100%;
  min-height: 20px;
  border-radius: 8px 8px 5px 5px;
}

.bar-group span {
  font-size: 11.5px;
  color: var(--text-muted);
  font-weight: 600;
}

.task-list {
  list-style: none;
  margin: 0;
  padding: 0.75rem 1.25rem 1.25rem;
  display: grid;
  gap: 0.6rem;
}

.task-list li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.7rem;
  padding: 0.65rem 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface-2);
}

.result-ic {
  width: 32px;
  height: 32px;
  border-radius: 9px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--primary-soft);
  color: var(--primary);
}

.result-info span {
  color: var(--text-strong);
  font-weight: 600;
  font-size: 13px;
}

.result-info small {
  color: var(--text-muted);
  font-size: 11.5px;
}

.empty-pad {
  padding: 1rem 1.25rem 1.25rem;
}

@media (max-width: 900px) {
  .split-2 {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .process-item {
    grid-template-columns: 1fr;
  }
}
</style>
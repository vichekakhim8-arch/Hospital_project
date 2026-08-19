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
        <button class="btn btn-primary" type="button" @click="onNewRequest">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          New Request
        </button>
      </template>
    </DashboardHeader>

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="laboratory-dashboard-view"
    />

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="laboratory-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
    />

    <div class="split-2">
      <div class="card">
        <div class="card-head">
          <div>
            <h3>Sample processing</h3>
            <span class="sub">Current workload</span>
          </div>
        </div>
        <div class="process-list">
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
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h3>Urgent requests</h3>
            <span class="sub">Priority queue</span>
          </div>
        </div>
        <div class="alert-list">
          <div v-for="request in urgentRequests" :key="request.id" class="alert-item">
            <div class="alert-icon" :style="{ background: request.color }">
              <i :class="request.icon" aria-hidden="true"></i>
            </div>
            <div class="alert-info">
              <strong>{{ request.patient }}</strong>
              <small>{{ request.test }} &middot; {{ request.time }}</small>
            </div>
            <span class="badge" :class="priorityClass(request.priority)">{{ request.priority }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="split-2 mt-3">
      <div class="card">
        <div class="card-head">
          <div>
            <h3>Turnaround time</h3>
            <span class="sub">Average by day</span>
          </div>
        </div>
        <div class="bar-chart">
          <div v-for="row in turnaround" :key="row.label" class="bar-group">
            <div class="track">
              <div class="bar" :style="{ height: row.value + '%', background: row.color }"></div>
            </div>
            <span>{{ row.label }}</span>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h3>Daily checklist</h3>
            <span class="sub">Lab operations</span>
          </div>
        </div>
        <ul class="task-list">
          <li v-for="task in tasks" :key="task.id" :class="task.done ? 'done' : ''">
            <input type="checkbox" :checked="task.done" :aria-label="task.title" readonly />
            <span>{{ task.title }}</span>
            <small>{{ task.time }}</small>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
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
const subtitle = computed(() => `Clinical analytics and workload overview — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const metricCards = [
  { id: 'new-requests', label: 'New requests', value: '148', icon: 'bi bi-file-earmark-medical', color: 'linear-gradient(135deg, #2a7de1, #5aa0f5)', change: '12% this week', trend: 'up', group: 'Requests' },
  { id: 'completed-tests', label: 'Completed tests', value: '121', icon: 'bi bi-check2-circle', color: 'linear-gradient(135deg, #10b981, #34d399)', change: '9% this week', trend: 'up', group: 'Results' },
  { id: 'pending-review', label: 'Pending review', value: '27', icon: 'bi bi-hourglass-split', color: 'linear-gradient(135deg, #f59e0b, #fbbf24)', change: '4% this week', trend: 'down', group: 'Requests' },
  { id: 'critical-alerts', label: 'Critical alerts', value: '06', icon: 'bi bi-exclamation-diamond-fill', color: 'linear-gradient(135deg, #ef4444, #fb7185)', change: '2% this week', trend: 'up', group: 'Alerts' },
]

const categories = computed(() => ['All', ...new Set(metricCards.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards : metricCards.filter((card) => card.group === activeCategory.value)
)

const processing = [
  { id: 1, name: 'Hematology', sample: 42, progress: 78, color: '#2a7de1' },
  { id: 2, name: 'Biochemistry', sample: 31, progress: 64, color: '#10b981' },
  { id: 3, name: 'Microbiology', sample: 18, progress: 52, color: '#8b5cf6' },
  { id: 4, name: 'Immunology', sample: 12, progress: 41, color: '#f59e0b' },
]

const urgentRequests = [
  { id: 1, patient: 'Sarah James', test: 'CBC & electrolytes', time: '08:45 AM', priority: 'High', icon: 'bi bi-clipboard2-pulse', color: '#fef3c7' },
  { id: 2, patient: 'Emma Carter', test: 'Blood culture', time: '09:10 AM', priority: 'Critical', icon: 'bi bi-droplet-half', color: '#fee2e2' },
  { id: 3, patient: 'Marcus Lee', test: 'Liver function', time: '09:50 AM', priority: 'Medium', icon: 'bi bi-flask', color: '#e0f2fe' },
]

const turnaround = [
  { label: 'Mon', value: 62, color: '#2a7de1' },
  { label: 'Tue', value: 58, color: '#2dd4bf' },
  { label: 'Wed', value: 68, color: '#60a5fa' },
  { label: 'Thu', value: 75, color: '#8b5cf6' },
  { label: 'Fri', value: 55, color: '#f59e0b' },
  { label: 'Sat', value: 49, color: '#fb7185' },
  { label: 'Sun', value: 44, color: '#34d399' },
]

const tasks = [
  { id: 1, title: 'Validate urgent CBC results', time: '08:30 AM', done: true },
  { id: 2, title: 'Prepare blood culture reports', time: '09:00 AM', done: false },
  { id: 3, title: 'Check reagent inventory', time: '10:15 AM', done: false },
  { id: 4, title: 'Archive completed chemistry panels', time: '11:00 AM', done: true },
]

const priorityClass = (p) => ({
  Critical: 'badge-danger',
  High: 'badge-warning',
  Medium: 'badge-info',
  Low: 'badge-success',
}[p] || 'badge-muted')

const handleExport = () => toast.info('Lab workload export is being prepared\u2026')
const onNewRequest = () => toast.info('New lab request form is opening\u2026')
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

.task-list li.done {
  background: var(--success-soft);
  border-color: rgba(16, 185, 129, 0.18);
}

.task-list input {
  accent-color: var(--primary);
}

.task-list span {
  color: var(--text-strong);
  font-weight: 600;
  font-size: 13px;
}

.task-list small {
  color: var(--text-muted);
  font-size: 11.5px;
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

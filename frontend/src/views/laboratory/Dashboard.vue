<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="goTo('tests')">
          <i class="bi bi-eyedropper" aria-hidden="true"></i>
          Tests
        </button>
        <button class="btn btn-outline" type="button" @click="goTo('requests')">
          <i class="bi bi-file-earmark-medical" aria-hidden="true"></i>
          Requests
        </button>
        <button class="btn btn-primary" type="button" @click="goTo('results')">
          <i class="bi bi-clipboard2-pulse" aria-hidden="true"></i>
          Results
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
            <h3>Recent requests</h3>
            <span class="sub">Latest laboratory requests</span>
          </div>
          <button class="btn btn-ghost btn-sm" type="button" @click="goTo('requests')">View all</button>
        </div>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Request</th>
                <th>Patient</th>
                <th>Test</th>
                <th>Status</th>
                <th>Priority</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in recentRequests" :key="r.id">
                <td data-label="Request"><span class="muted">{{ r.request_number || `#${r.id}` }}</span></td>
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ initials(r.patient?.name) }}</div>
                    <div class="name">{{ r.patient?.name || '—' }}</div>
                  </div>
                </td>
                <td data-label="Test">{{ r.lab_test?.name || '—' }}</td>
                <td data-label="Status">
                  <span class="badge" :class="statusClass(r.status)">{{ statusLabel(r.status) }}</span>
                </td>
                <td data-label="Priority">
                  <span class="badge" :class="priorityClass(r.priority)">{{ priorityLabel(r.priority) }}</span>
                </td>
              </tr>
              <tr v-if="!recentRequests.length">
                <td colspan="5">
                  <EmptyState icon="bi bi-file-earmark-medical" title="No requests yet" message="Requests will appear here once they are created." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div>
            <h3>Urgent requests</h3>
            <span class="sub">High priority queue</span>
          </div>
        </div>
        <div class="alert-list">
          <div v-for="request in urgentRequests" :key="request.id" class="alert-item">
            <div class="alert-icon" :style="{ background: request.priority === 'stat' ? '#fee2e2' : '#fef3c7' }">
              <i :class="request.priority === 'stat' ? 'bi bi-exclamation-triangle-fill' : 'bi bi-clock-history'" aria-hidden="true"></i>
            </div>
            <div class="alert-info">
              <strong>{{ request.patient?.name || '—' }}</strong>
              <small>{{ request.lab_test?.name || '—' }} &middot; {{ formatDateTime(request.requested_date) }}</small>
            </div>
            <span class="badge" :class="priorityClass(request.priority)">{{ priorityLabel(request.priority) }}</span>
          </div>
          <EmptyState v-if="!urgentRequests.length" icon="bi bi-check2-circle" title="Nothing urgent" message="No urgent or stat requests right now." />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '../../stores/authStore'
import { useLaboratoryStore } from '../../stores/laboratoryStore'
import { laboratoryService } from '../../services/laboratoryService'
import { getGreeting, getTodayLabel, formatDateTime } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const router = useRouter()
const auth = useAuthStore()
const labStore = useLaboratoryStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Clinical analytics and workload overview — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const resultsTotal = ref(0)

const testsTotal = computed(() => labStore.pagination.total)
const requestsTotal = computed(() => labStore.pagination.total)
const inProgressCount = computed(() => labStore.requests.filter((r) => r.status === 'in_progress').length)
const recentRequests = computed(() => labStore.requests)
const urgentRequests = computed(() => labStore.requests.filter((r) => ['urgent', 'stat'].includes(r.priority)))

const metricCards = computed(() => [
  { id: 'available-tests', label: 'Available Tests', value: testsTotal.value, icon: 'bi bi-eyedropper', color: 'var(--primary)', group: 'Catalog' },
  { id: 'total-requests', label: 'Total Requests', value: requestsTotal.value, icon: 'bi bi-file-earmark-medical', color: 'var(--info)', group: 'Requests' },
  { id: 'in-progress', label: 'In Progress', value: inProgressCount.value, icon: 'bi bi-arrow-repeat', color: 'var(--warning)', group: 'Requests' },
  { id: 'total-results', label: 'Results Recorded', value: resultsTotal.value, icon: 'bi bi-clipboard2-pulse', color: 'var(--success)', group: 'Results' },
])

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards.value : metricCards.value.filter((card) => card.group === activeCategory.value)
)

const statusLabel = (s) =>
  ({ pending: 'Pending', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' }[s] || s || '—')

const statusClass = (s) =>
  ({ pending: 'badge-warning', in_progress: 'badge-info', completed: 'badge-success', cancelled: 'badge-danger' }[s] || 'badge-muted')

const priorityLabel = (p) => ({ routine: 'Routine', urgent: 'Urgent', stat: 'Stat' }[p] || p || '—')

const priorityClass = (p) =>
  ({ routine: 'badge-info', urgent: 'badge-warning', stat: 'badge-danger' }[p] || 'badge-muted')

const initials = (name) => (name || 'NA').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'NA'

const goTo = (section) => router.push(`/laboratory/${section}`)

onMounted(async () => {
  try {
    await Promise.all([
      labStore.fetchTests({ per_page: 1 }),
      labStore.fetchRequests({ per_page: 6 }),
      labStore.fetchResults({ per_page: 6 }),
    ])
    const res = await laboratoryService.getResults({ per_page: 1 })
    resultsTotal.value = res?.data?.total ?? 0
  } catch (error) {
    /* dashboard loads quietly */
  }
})
</script>

<style scoped>
.alert-list {
  padding: 1rem 1.25rem 1.2rem;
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

@media (max-width: 900px) {
  .split-2 {
    grid-template-columns: 1fr;
  }
}
</style>
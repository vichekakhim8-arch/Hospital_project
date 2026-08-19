<template>
  <div class="page">
    <PageHeader title="Audit Logs" subtitle="Track all critical actions across the platform.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleFilters">
          <i class="bi bi-funnel" aria-hidden="true"></i>
          Filters
        </button>
        <button class="btn btn-primary" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="super-admin-audit-logs-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search logs…" label="Search logs" @update:model-value="currentPage = 1" />
      <select class="form-select" v-model="filterAction" aria-label="Filter by action" @change="currentPage = 1">
        <option value="">All Actions</option>
        <option v-for="a in actions" :key="a" :value="a">{{ a }}</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Action</th>
              <th>Hospital</th>
              <th>IP Address</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in pagedLogs" :key="log.id">
              <td data-label="Timestamp"><span class="muted">{{ log.time }}</span></td>
              <td data-label="User">
                <div class="cell-user"><div class="avatar sm">{{ initials(log.user) }}</div><div class="name">{{ log.user }}</div></div>
              </td>
              <td data-label="Action"><span class="badge" :class="actionClass(log.action)">{{ log.action }}</span></td>
              <td data-label="Hospital"><span class="muted">{{ log.hospital }}</span></td>
              <td data-label="IP Address"><span class="muted">{{ log.ip }}</span></td>
              <td data-label="Status"><span class="badge" :class="log.status === 'Success' ? 'badge-success' : 'badge-danger'">{{ log.status }}</span></td>
            </tr>
            <tr v-if="pagedLogs.length === 0">
              <td colspan="6">
                <EmptyState icon="bi bi-journal-x" title="No logs found" message="Try adjusting your search or filters.">
                  <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                </EmptyState>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} events</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const metricCards = [
  { id: 'total-events', label: 'Total Events', value: '48,210', icon: 'bi bi-list-check', color: 'var(--primary)' },
  { id: 'user-actions', label: 'User Actions', value: '12,402', icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'security-events', label: 'Security Events', value: '37', icon: 'bi bi-shield-exclamation', color: 'var(--warning)' },
]

const actions = ['Login', 'Create', 'Update', 'Delete', 'Export', 'Config Change']
const search = ref('')
const filterAction = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8

const logs = ref([
  { id: 1, time: 'Aug 18 09:42', user: 'Olivia Carter', action: 'Config Change', hospital: 'Central Medical', ip: '192.168.1.10', status: 'Success' },
  { id: 2, time: 'Aug 18 09:31', user: 'Liam Brooks', action: 'Login', hospital: 'Northside Clinic', ip: '10.0.2.14', status: 'Success' },
  { id: 3, time: 'Aug 18 09:20', user: 'Sophia Reed', action: 'Delete', hospital: 'Eastview Hospital', ip: '172.16.4.8', status: 'Success' },
  { id: 4, time: 'Aug 18 09:05', user: 'Unknown', action: 'Login', hospital: 'Westend Health', ip: '45.33.21.9', status: 'Failed' },
  { id: 5, time: 'Aug 18 08:58', user: 'Emma Foster', action: 'Export', hospital: 'Southgate Care', ip: '10.0.5.22', status: 'Success' },
  { id: 6, time: 'Aug 18 08:40', user: 'Lucas Gray', action: 'Update', hospital: 'Central Medical', ip: '192.168.1.30', status: 'Success' },
  { id: 7, time: 'Aug 18 08:22', user: 'Ava Hughes', action: 'Create', hospital: 'Northside Clinic', ip: '10.0.2.40', status: 'Success' },
  { id: 8, time: 'Aug 18 08:10', user: 'Mason Price', action: 'Config Change', hospital: 'Eastview Hospital', ip: '172.16.4.19', status: 'Success' },
  { id: 9, time: 'Aug 18 07:55', user: 'Isla Ward', action: 'Login', hospital: 'Southgate Care', ip: '10.0.5.51', status: 'Failed' },
  { id: 10, time: 'Aug 18 07:41', user: 'Ethan Cole', action: 'Update', hospital: 'Westend Health', ip: '10.0.7.12', status: 'Success' },
])

const filtered = computed(() =>
  logs.value.filter(l => {
    const q = search.value.toLowerCase()
    const match = !q || l.user.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.hospital.toLowerCase().includes(q) || l.ip.includes(q)
    const a = !filterAction.value || l.action === filterAction.value
    const t = !dateFilter.value || toDateKey(l.time) === dateFilter.value
    return match && a && t
  })
)
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedLogs = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const hasActiveFilters = computed(() => Boolean(search.value || filterAction.value || dateFilter.value))

const resetFilters = () => {
  search.value = ''
  filterAction.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const handleExport = () => {
  toast.info('Audit log export is being prepared…')
}

const handleFilters = () => {
  toast.info('Advanced filters are opening\u2026')
}

const actionClass = (a) => ({
  'Login': 'badge-info',
  'Create': 'badge-success',
  'Update': 'badge-primary',
  'Delete': 'badge-danger',
  'Export': 'badge-warning',
  'Config Change': 'badge-purple',
}[a] || 'badge-muted')

const initials = (name) => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
</script>

<style scoped>
.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>

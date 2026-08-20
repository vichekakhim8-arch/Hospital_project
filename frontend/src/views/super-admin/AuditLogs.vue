<template>
  <div class="page">
    <PageHeader title="Audit Logs" subtitle="Track all critical actions across the platform.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="loadLogs">
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="super-admin-audit-logs-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search logs…" label="Search logs" @update:model-value="onSearch" />
      <select class="form-select" v-model="filterAction" aria-label="Filter by action" @change="onFilterAction">
        <option value="">All Actions</option>
        <option v-for="a in actions" :key="a" :value="a">{{ a }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <LoadingState v-if="userStore.loading && !logs.length" />
      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Timestamp</th>
                <th>User</th>
                <th>Action</th>
                <th>Model</th>
                <th>IP Address</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="log in logs" :key="log.id">
                <td data-label="Timestamp"><span class="muted">{{ formatDateTime(log.created_at) }}</span></td>
                <td data-label="User">
                  <div class="cell-user">
                    <div class="avatar sm">{{ initials(log.user?.name || 'System') }}</div>
                    <div class="name">{{ log.user?.name || 'System' }}</div>
                  </div>
                </td>
                <td data-label="Action"><span class="badge" :class="actionClass(log.action)">{{ log.action }}</span></td>
                <td data-label="Model">
                  <span class="muted">{{ modelName(log.model_type) }}</span>
                  <span class="badge badge-muted" v-if="log.model_id">#{{ log.model_id }}</span>
                </td>
                <td data-label="IP Address"><span class="muted">{{ log.ip_address || '—' }}</span></td>
              </tr>
              <tr v-if="logs.length === 0">
                <td colspan="5">
                  <EmptyState icon="bi bi-journal-x" title="No logs found" message="Try adjusting your search or filters.">
                    <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} events</span>
          <AppPagination :current-page="page" :total-pages="totalPages" @change="onPage" />
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import { formatDateTime } from '../../utils/formatters.js'

const toast = useToast()
const userStore = useUserStore()

const search = ref('')
const filterAction = ref('')
const page = ref(1)
const perPage = 10

const logs = computed(() => userStore.auditLogs)
const total = computed(() => userStore.pagination.total || logs.value.length)
const totalPages = computed(() => Math.max(1, userStore.pagination.last_page || 1))
const start = computed(() => (total.value === 0 ? 0 : (page.value - 1) * perPage + 1))
const end = computed(() => Math.min(page.value * perPage, total.value))

const actions = computed(() => [...new Set(logs.value.map((l) => l.action).filter(Boolean))])

const hasActiveFilters = computed(() => Boolean(search.value || filterAction.value))

async function loadLogs() {
  try {
    await userStore.fetchAuditLogs({
      page: page.value,
      per_page: perPage,
      search: search.value || undefined,
      action: filterAction.value || undefined,
    })
  } catch (e) {
    toast.error(e.message)
  }
}

function onSearch() {
  page.value = 1
  loadLogs()
}

function onFilterAction() {
  page.value = 1
  loadLogs()
}

function onPage(p) {
  page.value = p
  loadLogs()
}

const resetFilters = () => {
  search.value = ''
  filterAction.value = ''
  onSearch()
}

const metricCards = computed(() => {
  const totalCount = total.value
  const security = logs.value.filter((l) => /login|logout|failed/i.test(String(l.action || ''))).length
  const userActions = logs.value.filter((l) => !/login|logout|failed/i.test(String(l.action || ''))).length
  return [
    { id: 'total-events', label: 'Total Events', value: String(totalCount), icon: 'bi bi-list-check', color: 'var(--primary)' },
    { id: 'user-actions', label: 'User Actions', value: String(userActions), icon: 'bi bi-person-check', color: 'var(--success)' },
    { id: 'security-events', label: 'Security Events', value: String(security), icon: 'bi bi-shield-exclamation', color: 'var(--warning)' },
  ]
})

function modelName(type) {
  return String(type || '')
    .split('\\')
    .pop()
    .replace(/Model$/i, '')
}

function actionClass(action) {
  const a = String(action || '').toLowerCase()
  if (/login|logout/i.test(a)) return 'badge-info'
  if (/create|added/i.test(a)) return 'badge-success'
  if (/update|edit/i.test(a)) return 'badge-primary'
  if (/delete|removed/i.test(a)) return 'badge-danger'
  if (/export/i.test(a)) return 'badge-warning'
  if (/failed|error/i.test(a)) return 'badge-danger'
  return 'badge-muted'
}

const initials = (name) =>
  String(name || '')
    .split(' ')
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

onMounted(loadLogs)
</script>

<style scoped>
.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
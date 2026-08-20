<template>
  <div class="page">
    <PageHeader title="Result Review" subtitle="Review and validate laboratory test results." />

    <DraggableStatGrid :cards="metricCards" storage-key="laboratory-results-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search patient, test or doctor…" label="Search results" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option value="normal">Normal</option>
        <option value="abnormal">Abnormal</option>
        <option value="completed">Completed</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" text="Loading results…" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Test</th>
              <th>Doctor</th>
              <th>Result Date</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in results" :key="r.id">
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ initials(r.patient?.name) }}</div>
                  <div class="name">{{ r.patient?.name || '—' }}</div>
                </div>
              </td>
              <td data-label="Test">
                <div>{{ r.lab_test?.name || '—' }}</div>
                <div class="meta muted">{{ r.lab_request?.request_number || '' }}</div>
              </td>
              <td data-label="Doctor"><span class="muted">{{ r.doctor?.name || '—' }}</span></td>
              <td data-label="Result Date"><span class="muted">{{ formatDate(r.result_date) }}</span></td>
              <td data-label="Status">
                <span class="badge" :class="statusClass(r.status)">
                  <i :class="statusIcon(r.status)" aria-hidden="true"></i>{{ statusLabel(r.status) }}
                </span>
              </td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View result" @click="openView(r)" />
                </div>
              </td>
            </tr>
            <tr v-if="results.length === 0">
              <td colspan="6">
                <EmptyState icon="bi bi-clipboard2-x" title="No results found" message="Try adjusting your search or filters.">
                  <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                </EmptyState>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} results</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showView" :title="`Result — ${viewing?.patient?.name || ''}`">
      <div v-if="viewing" class="result-detail">
        <div class="detail-row">
          <span class="detail-label">Patient</span>
          <strong class="detail-value">{{ viewing.patient?.name || '—' }}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Test</span>
          <strong class="detail-value">{{ viewing.lab_test?.name || '—' }} <span class="muted">({{ viewing.lab_test?.code || '' }})</span></strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Doctor</span>
          <strong class="detail-value">{{ viewing.doctor?.name || '—' }}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Result date</span>
          <strong class="detail-value">{{ formatDate(viewing.result_date) }}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Status</span>
          <span class="badge" :class="statusClass(viewing.status)">
            <i :class="statusIcon(viewing.status)" aria-hidden="true"></i>{{ statusLabel(viewing.status) }}
          </span>
        </div>
        <div v-if="resultEntries.length" class="detail-block">
          <span class="detail-label">Result data</span>
          <div class="kv-list">
            <div v-for="entry in resultEntries" :key="entry.key" class="kv-row">
              <span class="kv-key">{{ entry.key }}</span>
              <span class="kv-value">{{ entry.value }}</span>
            </div>
          </div>
        </div>
        <div v-if="viewing.notes" class="detail-row">
          <span class="detail-label">Notes</span>
          <strong class="detail-value">{{ viewing.notes }}</strong>
        </div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView = false">Close</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useLaboratoryStore } from '../../stores/laboratoryStore'
import { formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'

const toast = useToast()
const labStore = useLaboratoryStore()

const search = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const loading = ref(false)
const showView = ref(false)
const viewing = ref(null)

const results = computed(() => labStore.results)
const total = computed(() => labStore.pagination.total)
const totalPages = computed(() => labStore.pagination.last_page || 1)
const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * labStore.pagination.per_page + 1))
const end = computed(() => Math.min(currentPage.value * labStore.pagination.per_page, total.value))

const resultEntries = computed(() => {
  const data = viewing.value?.result_data
  if (!data || typeof data !== 'object') return []
  return Object.entries(data).map(([key, value]) => ({ key, value: String(value) }))
})

const countBy = (status) => labStore.results.filter((r) => r.status === status).length

const metricCards = computed(() => [
  { id: 'normal', label: 'Normal', value: countBy('normal'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'abnormal', label: 'Abnormal', value: countBy('abnormal'), icon: 'bi bi-exclamation-triangle', color: 'var(--danger)' },
  { id: 'completed', label: 'Completed', value: countBy('completed'), icon: 'bi bi-clipboard-check', color: 'var(--info)' },
  { id: 'total-results', label: 'Total Results', value: total.value, icon: 'bi bi-clipboard2-pulse', color: 'var(--primary)' },
])

const load = async () => {
  loading.value = true
  try {
    await labStore.fetchResults({
      page: currentPage.value,
      search: search.value || undefined,
      status: filterStatus.value || undefined,
      per_page: 10,
    })
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

watch(search, () => {
  currentPage.value = 1
  load()
})

watch(currentPage, () => load())

function openView(r) {
  viewing.value = r
  showView.value = true
}

const statusLabel = (s) =>
  ({ normal: 'Normal', abnormal: 'Abnormal', completed: 'Completed' }[s] || s || '—')

const statusClass = (s) =>
  ({ normal: 'badge-success', abnormal: 'badge-danger', completed: 'badge-info' }[s] || 'badge-muted')

const statusIcon = (s) =>
  ({ normal: 'bi bi-check2-circle', abnormal: 'bi bi-exclamation-triangle', completed: 'bi bi-clipboard-check' }[s] || '')

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value))

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  currentPage.value = 1
}

const initials = (name) => (name || 'NA').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'NA'

onMounted(load)
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}

.result-detail {
  display: grid;
  gap: 0.75rem;
}

.detail-row {
  display: grid;
  grid-template-columns: 110px 1fr;
  align-items: center;
  gap: 0.75rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--border);
}

.detail-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.detail-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.detail-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-strong);
}

.detail-block {
  display: grid;
  gap: 0.5rem;
  padding: 0.7rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.kv-list {
  display: grid;
  gap: 0.35rem;
}

.kv-row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.35rem 0;
  border-bottom: 1px dashed var(--border);
}

.kv-row:last-child {
  border-bottom: none;
}

.kv-key {
  font-weight: 600;
  color: var(--text-strong);
  font-size: 13px;
}

.kv-value {
  color: var(--text-secondary);
  font-size: 13px;
  text-align: right;
  word-break: break-word;
}
</style>
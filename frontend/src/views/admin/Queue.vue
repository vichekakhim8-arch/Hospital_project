<template>
  <div class="page">
    <PageHeader title="Queue" subtitle="Live patient flow and token management.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openToken">
          <i class="bi bi-ticket-detailed" aria-hidden="true"></i>
          Generate Token
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid v-if="!loading && !error" :cards="metricCards" storage-key="admin-queue-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by token, patient, doctor…" label="Search queue" />
      <select class="form-select" v-model="filter" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="queue" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchQueue" />

      <template v-else-if="view === 'table'">
        <div v-if="pagedQueue.length" class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Time</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="q in pagedQueue" :key="q.id ?? q.token">
                <td data-label="Token"><span class="token table-token">{{ q.token || '–' }}</span></td>
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ ini(nameOf(q.patient)) }}</div>
                    <div class="name">{{ nameOf(q.patient) || '–' }}</div>
                  </div>
                </td>
                <td data-label="Department">{{ q.department ?? q.dept ?? '–' }}</td>
                <td data-label="Doctor">Dr. {{ nameOf(q.doctor) || '–' }}</td>
                <td data-label="Time"><span class="muted">{{ q.time ?? q.queued_at ?? '–' }}</span></td>
                <td data-label="Status"><span class="badge" :class="statusClass(q.status)">{{ q.status || '–' }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton v-if="statusKey(q.status) !== 'served'" icon="bi bi-check-lg" label="Mark as served" @click="markServed(q)" />
                    <IconButton icon="bi bi-x-lg" label="Remove token" tone="danger" @click="openDelete(q)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="card-pad">
          <EmptyState icon="bi bi-ticket" title="No tokens found" message="No tokens match the current filters.">
            <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>
      </template>

      <template v-else>
        <div v-if="pagedQueue.length" class="card-pad">
          <div class="grid grid-3">
            <div class="card card-pad queue-card" v-for="q in pagedQueue" :key="q.id ?? q.token">
              <div class="flex items-center justify-between queue-head">
                <span class="token">{{ q.token || '–' }}</span>
                <span class="badge" :class="statusClass(q.status)">{{ q.status || '–' }}</span>
              </div>
              <div class="queue-patient">{{ nameOf(q.patient) || '–' }}</div>
              <div class="muted queue-meta">{{ q.department ?? q.dept ?? '–' }} · Dr. {{ nameOf(q.doctor) || '–' }}</div>
              <div class="flex items-center justify-between queue-foot">
                <span class="muted queue-time"><i class="bi bi-clock" aria-hidden="true"></i> {{ q.time ?? q.queued_at ?? '–' }}</span>
                <div class="row-actions">
                  <IconButton v-if="statusKey(q.status) !== 'served'" icon="bi bi-check-lg" label="Mark as served" @click="markServed(q)" />
                  <IconButton icon="bi bi-x-lg" label="Remove token" tone="danger" @click="openDelete(q)" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-ticket" title="No tokens found" message="No tokens match the current filters.">
          <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </template>

      <div v-if="!loading && !error && totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filteredQueue.length }} tokens</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showToken" title="Generate Token">
      <div v-if="errors.form" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        {{ errors.form }}
      </div>
      <form @submit.prevent="createToken" novalidate>
        <div class="form-group">
          <label class="form-label" for="q-patient">Patient name</label>
          <input id="q-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="tokenForm.patient" placeholder="e.g. Sarah Johnson" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="q-dept">Department</label>
            <select id="q-dept" class="form-control form-select" v-model="tokenForm.dept">
              <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="q-doctor">Doctor</label>
            <input id="q-doctor" class="form-control" v-model="tokenForm.doctor" placeholder="e.g. John Doe" />
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showToken = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="createToken" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-ticket-detailed" aria-hidden="true"></i>
          Generate Token
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Remove token?"
      :message="`This will remove token ${deleteTarget?.token || ''} for ${nameOf(deleteTarget?.patient) || 'this patient'} from the queue.`"
      confirm-text="Remove"
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import { getInitials } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import {
  getQueue,
  createQueueEntry,
  updateQueueEntry,
  deleteQueueEntry,
} from '../../services/queueService'

const toast = useToast()

const departments = computed(() => [...new Set(queue.value.map((q) => q.department ?? q.dept).filter(Boolean))])
const statusOptions = computed(() => [...new Set(queue.value.map((q) => q.status).filter(Boolean))])

const search = ref('')
const filter = ref('')
const currentPage = ref(1)
const perPage = 8
const view = ref('table')

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const error = ref('')
const showToken = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const errors = ref({})

const queue = ref([])

const tokenForm = ref(blankToken())

const statusKey = (s) => String(s || '').trim().toLowerCase()

const nameOf = (v) => {
  if (v && typeof v === 'object') return v.name ?? v.full_name ?? ''
  return v ?? ''
}

function blankToken() {
  return { patient: '', dept: departments.value[0] || '', doctor: '' }
}

async function fetchQueue() {
  loading.value = true
  error.value = ''
  try {
    const res = await getQueue()
    const list = res?.data ?? res?.items ?? res ?? []
    queue.value = Array.isArray(list) ? list : []
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function openToken() {
  tokenForm.value = blankToken()
  errors.value = {}
  showToken.value = true
}

async function createToken() {
  if (saving.value) return
  if (!tokenForm.value.patient.trim()) {
    errors.value = { patient: 'Patient name is required' }
    return
  }
  saving.value = true
  errors.value = {}
  try {
    const res = await createQueueEntry({
      patient: tokenForm.value.patient,
      department: tokenForm.value.dept,
      doctor: tokenForm.value.doctor || 'On Call',
    })
    const created = res?.data ?? res ?? {}
    const token = created.token ?? created.data?.token ?? ''
    toast.success(token ? `Token ${token} generated for ${tokenForm.value.patient}` : `Token generated for ${tokenForm.value.patient}`)
    showToken.value = false
    await fetchQueue()
  } catch (e) {
    if (e.status === 422 && e.errors) {
      errors.value = mapServerErrors(e.errors)
    } else {
      errors.value = { form: e.message }
      toast.error(e.message)
    }
  } finally {
    saving.value = false
  }
}

async function markServed(q) {
  try {
    await updateQueueEntry(q.id ?? q.token, { status: 'served' })
    toast.success(`Token ${q.token} marked as served`)
    await fetchQueue()
  } catch (e) {
    toast.error(e.message)
  }
}

function openDelete(q) {
  deleteTarget.value = q
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deleteQueueEntry(deleteTarget.value.id ?? deleteTarget.value.token)
    toast.success(`Token ${deleteTarget.value.token} removed from queue`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchQueue()
  } catch (e) {
    toast.error(e.message)
  } finally {
    deleting.value = false
  }
}

const countBy = (s) => queue.value.filter((q) => statusKey(q.status) === s).length

const metricCards = computed(() => [
  { id: 'waiting', label: 'Waiting', value: countBy('waiting'), icon: 'bi bi-people', color: 'var(--primary)' },
  { id: 'in-consultation', label: 'In Consultation', value: countBy('in consultation'), icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'served-today', label: 'Served', value: countBy('served'), icon: 'bi bi-check2-all', color: 'var(--success)' },
  { id: 'total-today', label: 'Total Today', value: queue.value.length, icon: 'bi bi-ticket', color: 'var(--warning)' },
])

const statusClass = (s) => {
  const k = statusKey(s)
  if (k === 'in consultation') return 'badge-info'
  if (k === 'served') return 'badge-success'
  return 'badge-warning'
}

const filteredQueue = computed(() =>
  queue.value.filter((q) => {
    const query = search.value.toLowerCase()
    const token = String(q.token || '').toLowerCase()
    const patient = nameOf(q.patient).toLowerCase()
    const dept = String(q.department ?? q.dept ?? '').toLowerCase()
    const doctor = nameOf(q.doctor).toLowerCase()
    const matchSearch = !query || token.includes(query) || patient.includes(query) || dept.includes(query) || doctor.includes(query)
    const matchStatus = !filter.value || statusKey(q.status) === statusKey(filter.value)
    return matchSearch && matchStatus
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filteredQueue.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filteredQueue.value.length))
const pagedQueue = computed(() => filteredQueue.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const hasActiveFilters = computed(() => Boolean(search.value || filter.value))

const resetFilters = () => {
  search.value = ''
  filter.value = ''
  currentPage.value = 1
}

const ini = (n) => getInitials(n)

watch([search, filter], () => {
  currentPage.value = 1
})

onMounted(fetchQueue)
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

.alert-danger {
  margin-bottom: 1rem;
}

.table-token {
  font-size: 0.95rem;
}

.queue-head {
  margin-bottom: 0.65rem;
}

.queue-patient {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.queue-meta {
  font-size: 12.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
}

.queue-foot {
  margin-top: 0.85rem;
}

.queue-time {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.token {
  font-size: 1.3rem;
  font-weight: 800;
  color: var(--primary);
  letter-spacing: 1px;
}
</style>
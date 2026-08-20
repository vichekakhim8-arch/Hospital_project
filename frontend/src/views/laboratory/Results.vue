<template>
  <div class="page">
    <PageHeader title="Result Review" subtitle="Review and validate laboratory test results.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-file-earmark-arrow-down" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          Add Result
        </button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="laboratory-results-card-order" />

      <div class="toolbar">
        <SearchInput v-model="search" placeholder="Search patient, test or doctor…" label="Search results" />
        <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
          <option value="">All Status</option>
          <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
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
                <th>Patient</th>
                <th>Test</th>
                <th>Doctor</th>
                <th>Result</th>
                <th>Updated</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in pagedResults" :key="r.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ initials(r.patient) }}</div>
                    <div class="name">{{ r.patient }}</div>
                  </div>
                </td>
                <td data-label="Test">{{ r.test_name ?? r.test?.name ?? r.test }}</td>
                <td data-label="Doctor"><span class="muted">{{ r.doctor }}</span></td>
                <td data-label="Result">{{ r.result }}</td>
                <td data-label="Updated"><span class="muted">{{ formatDateTime(r.updated_at ?? r.date) }}</span></td>
                <td data-label="Status">
                  <span class="badge" :class="statusClass(r.status)">
                    <i :class="statusIcon(r.status)" aria-hidden="true"></i>{{ statusKey(r.status) }}
                  </span>
                </td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View result" @click="openView(r)" />
                    <IconButton icon="bi bi-pencil" label="Edit result" @click="openForm(r)" />
                  </div>
                </td>
              </tr>
              <tr v-if="pagedResults.length === 0">
                <td colspan="7">
                  <EmptyState icon="bi bi-clipboard2-x" title="No results found" message="Try adjusting your search or filters.">
                    <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filteredResults.length }} results</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </div>
    </template>

    <!-- Add / Edit result modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Result' : 'Add Result'">
      <form @submit.prevent="saveResult" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="res-patient">Patient</label>
            <input id="res-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah James" />
            <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="res-test">Test</label>
            <select id="res-test" class="form-control form-select" :class="{ 'is-invalid': errors.test }" v-model="form.test_id">
              <option :value="null" disabled>Select a test…</option>
              <option v-for="test in tests" :key="test.id" :value="test.id">{{ test.name }}</option>
            </select>
            <div v-if="errors.test" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.test }}</div>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="res-doctor">Doctor</label>
            <input id="res-doctor" class="form-control" v-model="form.doctor" placeholder="e.g. Dr. Parker" />
          </div>
          <div class="form-group">
            <label class="form-label" for="res-status">Status</label>
            <select id="res-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="res-result">Result</label>
          <textarea id="res-result" class="form-control" v-model="form.result" rows="2" placeholder="e.g. Normal profile"></textarea>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveResult" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Result' }}
        </button>
      </template>
    </AppModal>

    <!-- View result modal -->
    <AppModal v-model="showView" :title="`Result #${viewing?.id || ''}`">
      <div v-if="viewing" class="result-detail">
        <div class="detail-row">
          <span class="detail-label">Patient</span>
          <strong class="detail-value">{{ viewing.patient }}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Test</span>
          <strong class="detail-value">{{ viewing.test_name ?? viewing.test?.name ?? viewing.test }}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Doctor</span>
          <strong class="detail-value">{{ viewing.doctor }}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Result</span>
          <strong class="detail-value">{{ viewing.result }}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Updated</span>
          <strong class="detail-value">{{ formatDateTime(viewing.updated_at ?? viewing.date) }}</strong>
        </div>
        <div class="detail-row">
          <span class="detail-label">Status</span>
          <span class="badge" :class="statusClass(viewing.status)">
            <i :class="statusIcon(viewing.status)" aria-hidden="true"></i>{{ statusKey(viewing.status) }}
          </span>
        </div>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { toDateKey, formatDateTime, getInitials } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import { getResults, createResult, updateResult, getTests } from '../../services/laboratoryService'

const toast = useToast()

const statusOptions = ['Reviewed', 'Pending', 'Attention']

const search = ref('')
const filterStatus = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8

const loading = ref(false)
const error = ref('')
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
    results.value = toList(await getResults())
    tests.value = toList(await getTests())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const editing = ref(null)
const viewing = ref(null)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  return { patient: '', test_id: null, doctor: '', result: '', status: 'Pending' }
}

function openForm(r) {
  editing.value = r ? r.id : null
  form.value = r
    ? { patient: r.patient, test_id: r.test_id ?? r.test?.id ?? null, doctor: r.doctor || '', result: r.result || '', status: statusKey(r.status) }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient.trim()) errs.patient = 'Patient name is required'
  if (!form.value.test_id) errs.test = 'Select a test'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveResult() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      patient: form.value.patient,
      test_id: form.value.test_id,
      doctor: form.value.doctor,
      result: form.value.result,
      status: form.value.status,
    }
    if (editing.value) {
      await updateResult(editing.value, payload)
      toast.success('Result updated successfully')
    } else {
      await createResult(payload)
      toast.success('Result added successfully')
    }
    showForm.value = false
    currentPage.value = 1
    await fetchAll()
  } catch (e) {
    errors.value = mapServerErrors(e)
  } finally {
    saving.value = false
  }
}

function openView(r) {
  viewing.value = r
  showView.value = true
}

const handleExport = () => window.print()

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value || dateFilter.value))

const statusKey = (s) => {
  const v = String(s || '').toLowerCase()
  if (['reviewed', 'completed', 'reported'].includes(v)) return 'Reviewed'
  if (['attention', 'abnormal', 'critical'].includes(v)) return 'Attention'
  return 'Pending'
}

const filteredResults = computed(() => {
  return results.value.filter((item) => {
    const query = search.value.trim().toLowerCase()
    const itemTest = String(item.test_name ?? item.test?.name ?? item.test ?? '')
    const matchesQuery =
      !query ||
      item.patient?.toLowerCase().includes(query) ||
      itemTest.toLowerCase().includes(query) ||
      (item.doctor || '').toLowerCase().includes(query)
    const matchesStatus = !filterStatus.value || statusKey(item.status) === filterStatus.value
    const matchesDate = !dateFilter.value || toDateKey(item.updated_at ?? item.date) === dateFilter.value
    return matchesQuery && matchesStatus && matchesDate
  })
})

const countBy = (status) => results.value.filter((r) => statusKey(r.status) === status).length

const metricCards = computed(() => [
  { id: 'reviewed', label: 'Reviewed', value: countBy('Reviewed'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'pending', label: 'Pending', value: countBy('Pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'needs-attention', label: 'Needs Attention', value: countBy('Attention'), icon: 'bi bi-exclamation-triangle', color: 'var(--danger)' },
  { id: 'total-results', label: 'Total Results', value: results.value.length, icon: 'bi bi-clipboard2-pulse', color: 'var(--primary)' },
])

const totalPages = computed(() => Math.max(1, Math.ceil(filteredResults.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filteredResults.value.length))
const pagedResults = computed(() => filteredResults.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const statusClass = (s) => ({
  Reviewed: 'badge-success',
  Pending: 'badge-warning',
  Attention: 'badge-danger',
}[statusKey(s)] || 'badge-muted')

const statusIcon = (s) => ({
  Reviewed: 'bi bi-check2-circle',
  Pending: 'bi bi-hourglass-split',
  Attention: 'bi bi-exclamation-triangle',
}[statusKey(s)] || '')

const initials = (name) => getInitials(name || '?')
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
</style>
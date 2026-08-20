<template>
  <div class="page">
    <PageHeader title="Sample Requests" subtitle="Track and process laboratory test requests.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-funnel" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          New Request
        </button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="laboratory-requests-card-order" />

      <div class="toolbar">
        <SearchInput v-model="search" placeholder="Search patient or test…" label="Search requests" />
        <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
          <option value="">All Status</option>
          <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
        </select>
        <select class="form-select" v-model="filterDepartment" aria-label="Filter by department" @change="currentPage = 1">
          <option value="">All Departments</option>
          <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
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
                <th>Department</th>
                <th>Requested</th>
                <th>Status</th>
                <th>Priority</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in pagedRequests" :key="r.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ initials(r.patient) }}</div>
                    <div>
                      <div class="name">{{ r.patient }}</div>
                      <div class="meta">#{{ r.id }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Test">{{ r.test_name ?? r.test?.name ?? r.test }}</td>
                <td data-label="Department">{{ r.department }}</td>
                <td data-label="Requested"><span class="muted">{{ formatDateTime(r.created_at ?? r.date) }}</span></td>
                <td data-label="Status">
                  <span class="badge" :class="statusClass(r.status)">
                    <i :class="statusIcon(r.status)" aria-hidden="true"></i>{{ statusLabel(r.status) }}
                  </span>
                </td>
                <td data-label="Priority">
                  <span class="badge" :class="priorityClass(r.priority)">{{ priorityLabel(r.priority) }}</span>
                </td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View request" @click="openView(r)" />
                    <IconButton
                      icon="bi bi-arrow-right-circle"
                      :label="isCompleted(r.status) ? 'Mark completed' : 'Process request'"
                      :disabled="isCompleted(r.status)"
                      @click="processRequest(r)"
                    />
                  </div>
                </td>
              </tr>
              <tr v-if="pagedRequests.length === 0">
                <td colspan="7">
                  <EmptyState icon="bi bi-file-earmark-medical" title="No requests found" message="Try adjusting your search or filters.">
                    <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filteredRequests.length }} requests</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </div>
    </template>

    <!-- Add request modal -->
    <AppModal v-model="showForm" :title="'New Lab Request'">
      <form @submit.prevent="saveRequest" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="r-patient">Patient name</label>
            <input id="r-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah James" />
            <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="r-test">Test</label>
            <select id="r-test" class="form-control form-select" :class="{ 'is-invalid': errors.test }" v-model="form.test_id">
              <option :value="null" disabled>Select a test…</option>
              <option v-for="test in tests" :key="test.id" :value="test.id">{{ test.name }}</option>
            </select>
            <div v-if="errors.test" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.test }}</div>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="r-dept">Department</label>
            <select id="r-dept" class="form-control form-select" v-model="form.department">
              <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="r-priority">Priority</label>
            <select id="r-priority" class="form-control form-select" v-model="form.priority">
              <option v-for="p in priorities" :key="p" :value="p">{{ p }}</option>
            </select>
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveRequest" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Add Request
        </button>
      </template>
    </AppModal>

    <!-- View request modal -->
    <AppModal v-model="showView" :title="`Request #${viewing?.id || ''}`">
      <div v-if="viewing" class="profile-view">
        <div class="profile-hero">
          <div class="avatar lg ring">{{ initials(viewing.patient) }}</div>
          <div class="profile-id">
            <div class="profile-name">{{ viewing.patient }}</div>
            <div class="profile-meta"><i class="bi bi-file-earmark-medical" aria-hidden="true"></i> {{ viewing.test_name ?? viewing.test?.name ?? viewing.test }}</div>
          </div>
          <span class="badge" :class="statusClass(viewing.status)">
            <i :class="statusIcon(viewing.status)" aria-hidden="true"></i>{{ statusLabel(viewing.status) }}
          </span>
        </div>
        <div class="divider"></div>
        <div class="profile-grid">
          <div class="profile-field">
            <span class="profile-label">Department</span>
            <span class="profile-value">{{ viewing.department }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Priority</span>
            <span class="profile-value">{{ priorityLabel(viewing.priority) }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Requested</span>
            <span class="profile-value">{{ formatDateTime(viewing.created_at ?? viewing.date) }}</span>
          </div>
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
import { getRequests, createRequest, updateRequestStatus, getTests } from '../../services/laboratoryService'

const toast = useToast()

const defaultDepartments = ['Cardiology', 'Neurology', 'General']
const statusOptions = ['Pending', 'In progress', 'Completed']
const priorities = ['Critical', 'High', 'Medium', 'Low']

const search = ref('')
const filterStatus = ref('')
const filterDepartment = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8

const loading = ref(false)
const error = ref('')
const requests = ref([])
const tests = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    requests.value = toList(await getRequests())
    tests.value = toList(await getTests())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const departments = computed(() => [...new Set([...defaultDepartments, ...requests.value.map((r) => r.department).filter(Boolean)])])

const statusOf = (s) => {
  const v = String(s || '').toLowerCase().replace(/[-\s]+/g, '_')
  if (['completed', 'done', 'reported'].includes(v)) return 'completed'
  if (['in_progress', 'processing', 'in_progress_', 'progress'].includes(v)) return 'in_progress'
  if (['pending', 'collected'].includes(v)) return 'pending'
  return v || 'pending'
}
const isCompleted = (s) => statusOf(s) === 'completed'
const statusLabel = (s) => ({ pending: 'Pending', in_progress: 'In progress', completed: 'Completed' }[statusOf(s)] || s)
const statusKey = (s) => ({ pending: 'Pending', in_progress: 'In progress', completed: 'Completed' }[statusOf(s)] || s)

const priorityKey = (p) => String(p || 'Medium').toLowerCase() === 'critical' ? 'Critical' : String(p || 'Medium').toLowerCase() === 'high' ? 'High' : String(p || 'Medium').toLowerCase() === 'low' ? 'Low' : 'Medium'
const priorityLabel = (p) => priorityKey(p)

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const viewing = ref(null)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  return { patient: '', test_id: null, department: departments.value[0], priority: 'Medium' }
}

function openForm() {
  form.value = blankForm()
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

async function saveRequest() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    await createRequest({
      patient: form.value.patient,
      test_id: form.value.test_id,
      department: form.value.department,
      priority: form.value.priority,
    })
    toast.success('Lab request added successfully')
    showForm.value = false
    currentPage.value = 1
    await fetchAll()
  } catch (e) {
    errors.value = mapServerErrors(e)
  } finally {
    saving.value = false
  }
}

async function processRequest(r) {
  if (saving.value) return
  if (isCompleted(r.status)) return
  saving.value = true
  const next = statusOf(r.status) === 'pending' ? 'in_progress' : 'completed'
  try {
    await updateRequestStatus(r.id, next)
    if (next === 'in_progress') toast.info(`Request #${r.id} is now in progress`)
    else toast.success(`Request #${r.id} completed`)
    await fetchAll()
  } catch (e) {
    toast.error(e.message)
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
  filterDepartment.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value || filterDepartment.value || dateFilter.value))

const filteredRequests = computed(() => {
  return requests.value.filter((item) => {
    const query = search.value.trim().toLowerCase()
    const itemTest = String(item.test_name ?? item.test?.name ?? item.test ?? '')
    const matchesQuery = !query || item.patient?.toLowerCase().includes(query) || itemTest.toLowerCase().includes(query)
    const matchesStatus = !filterStatus.value || statusKey(item.status) === filterStatus.value
    const matchesDepartment = !filterDepartment.value || item.department === filterDepartment.value
    const matchesDate = !dateFilter.value || toDateKey(item.created_at ?? item.date) === dateFilter.value
    return matchesQuery && matchesStatus && matchesDepartment && matchesDate
  })
})

const countBy = (status) => requests.value.filter((r) => statusOf(r.status) === status).length

const metricCards = computed(() => [
  { id: 'pending', label: 'Pending', value: countBy('pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'in-progress', label: 'In Progress', value: countBy('in_progress'), icon: 'bi bi-arrow-repeat', color: 'var(--info)' },
  { id: 'completed', label: 'Completed', value: countBy('completed'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'total-requests', label: 'Total Requests', value: requests.value.length, icon: 'bi bi-file-earmark-medical', color: 'var(--primary)' },
])

const totalPages = computed(() => Math.max(1, Math.ceil(filteredRequests.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filteredRequests.value.length))
const pagedRequests = computed(() => filteredRequests.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const statusClass = (s) => ({
  pending: 'badge-warning',
  in_progress: 'badge-info',
  completed: 'badge-success',
}[statusOf(s)] || 'badge-muted')

const statusIcon = (s) => ({
  pending: 'bi bi-hourglass-split',
  in_progress: 'bi bi-arrow-repeat',
  completed: 'bi bi-check2-circle',
}[statusOf(s)] || '')

const priorityClass = (p) => ({
  Critical: 'badge-danger',
  High: 'badge-warning',
  Medium: 'badge-info',
  Low: 'badge-success',
}[priorityKey(p)] || 'badge-muted')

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

/* View modal */
.profile-hero {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.profile-id {
  flex: 1;
  min-width: 180px;
}

.profile-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-strong);
}

.profile-meta {
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 2px;
}

.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
}

.profile-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.profile-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.profile-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-strong);
}
</style>
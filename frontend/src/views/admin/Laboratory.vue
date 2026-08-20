<template>
  <div class="page">
    <PageHeader title="Laboratory" subtitle="Test requests and results management.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-flask" aria-hidden="true"></i>
          New Test
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-laboratory-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by patient, test or requester…" label="Search lab tests" />
      <select class="form-select" v-model="filterResult" aria-label="Filter by result" @change="currentPage = 1">
        <option value="">All Results</option>
        <option v-for="r in resultOptions" :key="r" :value="r">{{ r }}</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="laboratory" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchTests" />
      <template v-else-if="labs.length">
        <template v-if="view === 'table'">
          <div class="table-wrap">
            <table class="data-table responsive">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Test</th>
                  <th>Requested By</th>
                  <th>Date</th>
                  <th>Result</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="l in pagedLabs" :key="l.id">
                  <td data-label="Patient">
                    <div class="cell-user">
                      <div class="avatar sm">{{ getInitials(patientOf(l)) }}</div>
                      <div class="name">{{ patientOf(l) }}</div>
                    </div>
                  </td>
                  <td data-label="Test">{{ testOf(l) }}</td>
                  <td data-label="Requested By">{{ byOf(l) }}</td>
                  <td data-label="Date"><span class="muted">{{ dateOf(l) }}</span></td>
                  <td data-label="Result"><span class="badge" :class="resultClass(resultOf(l))">{{ resultOf(l) }}</span></td>
                  <td data-label="Actions">
                    <div class="row-actions justify-end">
                      <IconButton icon="bi bi-eye" label="View request" @click="openView(l)" />
                      <IconButton icon="bi bi-pencil" label="Edit request" @click="openForm(l)" />
                      <IconButton icon="bi bi-trash" label="Delete request" tone="danger" @click="openDelete(l)" />
                    </div>
                  </td>
                </tr>
                <tr v-if="pagedLabs.length === 0">
                  <td colspan="6">
                    <EmptyState icon="bi bi-clipboard-x" title="No tests found" message="Try adjusting your search or filters.">
                      <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                    </EmptyState>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <div v-else class="card-pad">
          <div class="list-grid">
            <DataCard
              v-for="l in pagedLabs"
              :key="l.id"
              :avatar="getInitials(patientOf(l))"
              :title="patientOf(l)"
              :subtitle="testOf(l)"
              :id-tag="`Request #${l.id}`"
              :status="resultOf(l)"
              :status-class="resultClass(resultOf(l))"
            >
              <div class="entity-meta"><i class="bi bi-person-badge" aria-hidden="true"></i><span>{{ byOf(l) }}</span></div>
              <div class="entity-meta"><i class="bi bi-calendar3" aria-hidden="true"></i><span>{{ dateOf(l) }}</span></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-eye" label="View request" @click="openView(l)" />
                  <IconButton icon="bi bi-pencil" label="Edit request" @click="openForm(l)" />
                  <IconButton icon="bi bi-trash" label="Delete request" tone="danger" @click="openDelete(l)" />
                </div>
              </template>
            </DataCard>
          </div>
          <EmptyState v-if="pagedLabs.length === 0" icon="bi bi-clipboard-x" title="No tests found" message="Try adjusting your search or filters.">
            <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} tests</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </template>

      <EmptyState v-else icon="bi bi-clipboard-x" title="No tests yet" message="Create your first lab test to get started.">
        <button class="btn btn-outline btn-sm" type="button" @click="openForm()">New Test</button>
      </EmptyState>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Test' : 'New Test'">
      <form @submit.prevent="saveTest" novalidate>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="form-group">
          <label class="form-label" for="l-patient">Patient</label>
          <input id="l-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Emily Davis" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="l-test">Test</label>
            <input id="l-test" class="form-control" v-model="form.test" placeholder="e.g. Complete Blood Count" />
          </div>
          <div class="form-group">
            <label class="form-label" for="l-by">Requested By</label>
            <input id="l-by" class="form-control" v-model="form.by" placeholder="e.g. Dr. Lucy Smith" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="l-date">Date</label>
            <input id="l-date" class="form-control" v-model="form.date" placeholder="e.g. 2026-08-17" />
          </div>
          <div class="form-group">
            <label class="form-label" for="l-result">Result</label>
            <select id="l-result" class="form-control form-select" v-model="form.result">
              <option v-for="r in resultOptions" :key="r" :value="r">{{ r }}</option>
            </select>
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveTest" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Test' }}
        </button>
      </template>
    </AppModal>

    <!-- View modal -->
    <AppModal v-model="showView" :title="`Lab Request #${viewing?.id || ''}`">
      <div v-if="viewing" class="view-grid">
        <div class="view-field">
          <span class="view-label">Patient</span>
          <span class="view-value">{{ patientOf(viewing) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Test</span>
          <span class="view-value">{{ testOf(viewing) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Requested By</span>
          <span class="view-value">{{ byOf(viewing) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Date</span>
          <span class="view-value">{{ dateOf(viewing) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Result</span>
          <span class="view-value"><span class="badge" :class="resultClass(resultOf(viewing))">{{ resultOf(viewing) }}</span></span>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete test?"
      :message="`This will permanently delete the lab test for ${deleteTarget ? patientOf(deleteTarget) : 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
      :loading="saving"
      @confirm="confirmDelete"
    />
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
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { getTests, createTest, updateTest, deleteTest, updateRequestStatus } from '../../services/laboratoryService'
import { mapServerErrors } from '../../utils/validators.js'
import { getInitials, toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const baseResultOptions = ['Ready', 'Pending', 'In Progress']

const search = ref('')
const filterResult = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const view = ref('table')

const loading = ref(false)
const error = ref('')
const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const labs = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchTests() {
  loading.value = true
  error.value = ''
  try {
    labs.value = toList(await getTests())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchTests)

const patientOf = (l) => l.patient || l.patient_name || l.patientName || '–'
const testOf = (l) => l.test || l.name || l.test_name || l.testName || '–'
const byOf = (l) => l.by || l.requester || l.requested_by || l.requestedBy || l.requester_name || '–'
const dateOf = (l) => l.date || l.created_at || l.createdAt || l.requested_at || '–'
const resultOf = (l) => l.result || l.status || l.result_status || '–'

const resultOptions = computed(() => [...new Set([...baseResultOptions, ...labs.value.map((l) => resultOf(l)).filter(Boolean)])])

const form = ref(blankForm())

function blankForm() {
  return { patient: '', test: '', by: '', date: '', result: 'Pending' }
}

function openForm(l) {
  editing.value = l ? l.id : null
  form.value = l
    ? { patient: patientOf(l), test: testOf(l), by: byOf(l), date: dateOf(l), result: resultOf(l) }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient || !form.value.patient.trim()) errs.patient = 'Patient name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveTest() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    const payload = {
      patient: form.value.patient,
      test: form.value.test,
      requested_by: form.value.by,
      date: form.value.date,
      status: form.value.result,
    }
    if (editing.value) {
      const target = labs.value.find((x) => x.id === editing.value)
      if (target && (target.request_id || target.requestId)) {
        await updateRequestStatus(target.request_id || target.requestId, form.value.result)
        toast.success('Lab request status updated successfully')
      } else {
        await updateTest(editing.value, payload)
        toast.success('Lab test updated successfully')
      }
    } else {
      await createTest(payload)
      toast.success('Lab test created')
    }
    showForm.value = false
    await fetchTests()
  } catch (e) {
    if (e.status === 422 && e.errors) errors.value = mapServerErrors(e.errors)
    else errors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}

function openView(l) {
  viewing.value = l
  showView.value = true
}

function openDelete(l) {
  deleteTarget.value = l
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  if (saving.value) return
  saving.value = true
  try {
    await deleteTest(deleteTarget.value.id)
    toast.success(`Lab test for ${patientOf(deleteTarget.value)} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchTests()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const handleExport = () => {
  if (!labs.value.length) {
    toast.info('No lab data to export')
    return
  }
  toast.info('Lab export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterResult.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterResult.value || dateFilter.value))

const filtered = computed(() =>
  labs.value.filter((l) => {
    const q = search.value.toLowerCase()
    const matchSearch =
      !q ||
      patientOf(l).toLowerCase().includes(q) ||
      testOf(l).toLowerCase().includes(q) ||
      byOf(l).toLowerCase().includes(q)
    const matchResult = !filterResult.value || resultOf(l) === filterResult.value
    const matchDate = !dateFilter.value || toDateKey(dateOf(l)) === dateFilter.value
    return matchSearch && matchResult && matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedLabs = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const countBy = (r) => labs.value.filter((l) => resultOf(l).toLowerCase() === String(r).toLowerCase()).length

const metricCards = computed(() => [
  { id: 'requests', label: 'Requests', value: labs.value.length, icon: 'bi bi-clipboard-data', color: 'var(--primary)' },
  { id: 'in-progress', label: 'In Progress', value: countBy('In Progress'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'completed', label: 'Completed', value: countBy('Ready'), icon: 'bi bi-check2-all', color: 'var(--success)' },
])

const resultClass = (r) => (r === 'Ready' ? 'badge-success' : r === 'Pending' ? 'badge-warning' : 'badge-info')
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

.form-error {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--danger-soft);
  color: var(--danger);
  border-radius: var(--radius-sm);
  padding: 0.6rem 0.8rem;
  font-size: 13px;
  margin-bottom: 0.9rem;
}

/* View modal */
.view-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.view-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.view-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.view-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-strong);
}
</style>
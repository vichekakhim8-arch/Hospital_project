<template>
  <div class="page">
    <PageHeader title="Laboratory" subtitle="Manage lab tests, requests and results.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openRequestForm()">
          <i class="bi bi-flask" aria-hidden="true"></i>
          New Request
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-laboratory-card-order" />

    <!-- Tabs -->
    <div class="card card-pad">
      <div class="tabs" role="tablist" aria-label="Laboratory sections">
        <button class="tab" :class="{ active: active === 'requests' }" role="tab" :aria-selected="active === 'requests'" @click="switchTab('requests')">
          <i class="bi bi-clipboard2-pulse" aria-hidden="true"></i> Requests
        </button>
        <button class="tab" :class="{ active: active === 'tests' }" role="tab" :aria-selected="active === 'tests'" @click="switchTab('tests')">
          <i class="bi bi-eyedropper" aria-hidden="true"></i> Tests
        </button>
      </div>

      <!-- Requests -->
      <div v-show="active === 'requests'">
        <div class="toolbar">
          <SearchInput v-model="search" placeholder="Search by request #, patient or doctor…" label="Search requests" />
          <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="onFilterChange">
            <option value="">All Status</option>
            <option v-for="s in requestStatusOptions" :key="s" :value="s">{{ statusLabel(s) }}</option>
          </select>
          <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
            <i class="bi bi-x-circle" aria-hidden="true"></i>
            Clear Filters
          </button>
        </div>

        <LoadingState v-if="laboratoryStore.loading" text="Loading requests…" :rows="4" />
        <div v-else class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Request</th>
                <th>Patient</th>
                <th>Tests</th>
                <th>Priority</th>
                <th>Date</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in laboratoryStore.requests" :key="r.id">
                <td data-label="Request"><span class="strong">{{ r.request_number || `#${r.id}` }}</span></td>
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ getInitials(r.patient?.name) }}</div>
                    <div class="name">{{ r.patient?.name || '—' }}</div>
                  </div>
                </td>
                <td data-label="Tests">
                  <span v-if="r.tests?.length" class="muted">{{ r.tests.map((t) => t.name || t.test_name).join(', ') }}</span>
                  <span v-else>{{ r.test_type || '—' }}</span>
                </td>
                <td data-label="Priority"><span class="badge" :class="priorityClass(r.priority)">{{ statusLabel(r.priority) }}</span></td>
                <td data-label="Date"><span class="muted">{{ formatDate(r.requested_date || r.created_at) }}</span></td>
                <td data-label="Status"><StatusBadge :status="statusLabel(r.status)" /></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View / add result" @click="openRequest(r)" />
                    <IconButton v-if="!['completed', 'cancelled'].includes(String(r.status || '').toLowerCase())" icon="bi bi-pencil" label="Edit request" @click="openRequestForm(r)" />
                    <IconButton icon="bi bi-trash" label="Delete request" tone="danger" @click="openDelete(r)" />
                  </div>
                </td>
              </tr>
              <tr v-if="laboratoryStore.requests.length === 0">
                <td colspan="7">
                  <EmptyState icon="bi bi-clipboard2-pulse" title="No requests found" message="Try adjusting your search or filters.">
                    <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="laboratoryStore.pagination.last_page > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ laboratoryStore.pagination.total }} requests</span>
          <AppPagination :current-page="laboratoryStore.pagination.current_page" :total-pages="laboratoryStore.pagination.last_page" @change="goPage" />
        </div>
      </div>

      <!-- Tests -->
      <div v-show="active === 'tests'">
        <div class="flex items-center justify-between" style="margin-bottom: 0.85rem">
          <p class="muted" style="margin: 0; font-size: 13px">Test catalog used when creating lab requests.</p>
          <button class="btn btn-primary" type="button" @click="openTestForm()"><i class="bi bi-eyedropper" aria-hidden="true"></i> Add Test</button>
        </div>
        <LoadingState v-if="testsLoading" text="Loading tests…" :rows="4" />
        <div v-else class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Test</th>
                <th>Code</th>
                <th>Category</th>
                <th>Turnaround</th>
                <th class="text-right">Price</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="t in tests" :key="t.id">
                <td data-label="Test">
                  <div class="cell-user">
                    <div class="avatar sm"><i class="bi bi-eyedropper" aria-hidden="true"></i></div>
                    <div class="name">{{ t.name }}</div>
                  </div>
                </td>
                <td data-label="Code"><span class="muted">{{ t.code || '—' }}</span></td>
                <td data-label="Category">{{ t.category || '—' }}</td>
                <td data-label="Turnaround"><span class="muted">{{ t.turnaround_time ? `${t.turnaround_time} min` : '—' }}</span></td>
                <td data-label="Price" class="text-right"><span class="strong">{{ formatCurrency(t.price) }}</span></td>
                <td data-label="Status"><StatusBadge :status="statusLabel(t.status)" /></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-pencil" label="Edit test" @click="openTestForm(t)" />
                    <IconButton icon="bi bi-trash" label="Delete test" tone="danger" @click="openDeleteTest(t)" />
                  </div>
                </td>
              </tr>
              <tr v-if="tests.length === 0">
                <td colspan="7">
                  <EmptyState icon="bi bi-eyedropper" title="No tests in catalog" message="Add a test to get started.">
                    <button class="btn btn-outline btn-sm" type="button" @click="openTestForm()">Add Test</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Request form modal -->
    <AppModal v-model="showRequestForm" :title="editingRequest ? 'Edit Request' : 'New Lab Request'">
      <form @submit.prevent="saveRequest" novalidate>
        <div class="form-group">
          <label class="form-label" for="l-patient">Patient</label>
          <select id="l-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="requestForm.patient_id">
            <option value="">Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }} <template v-if="p.patient_number">(#{{ p.patient_number }})</template></option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="l-doctor">Doctor</label>
            <select id="l-doctor" class="form-control form-select" v-model="requestForm.doctor_id">
              <option value="">Unassigned</option>
              <option v-for="doc in doctors" :key="doc.id" :value="doc.id">{{ doc.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="l-priority">Priority</label>
            <select id="l-priority" class="form-control form-select" v-model="requestForm.priority">
              <option value="normal">Normal</option>
              <option value="urgent">Urgent</option>
              <option value="stat">STAT</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Tests</label>
          <div class="check-group">
            <label v-for="t in tests" :key="t.id" class="check-row">
              <input type="checkbox" :value="t.id" v-model="requestForm.test_ids" />
              <span>{{ t.name }} <span class="muted">— {{ formatCurrency(t.price) }}</span></span>
            </label>
          </div>
          <div v-if="errors.test_ids" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.test_ids }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="l-notes">Clinical notes</label>
          <textarea id="l-notes" class="form-control" rows="2" v-model="requestForm.notes" placeholder="Indications, special instructions…"></textarea>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showRequestForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveRequest" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editingRequest ? 'Save Changes' : 'Create Request' }}
        </button>
      </template>
    </AppModal>

    <!-- Test form modal -->
    <AppModal v-model="showTestForm" :title="editingTest ? 'Edit Test' : 'Add Test'">
      <form @submit.prevent="saveTest" novalidate>
        <div class="form-group">
          <label class="form-label" for="t-name">Test name</label>
          <input id="t-name" class="form-control" :class="{ 'is-invalid': errors.tname }" v-model="testForm.name" placeholder="e.g. Complete Blood Count" />
          <div v-if="errors.tname" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.tname }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="t-code">Code</label>
            <input id="t-code" class="form-control" v-model="testForm.code" />
          </div>
          <div class="form-group">
            <label class="form-label" for="t-cat">Category</label>
            <input id="t-cat" class="form-control" v-model="testForm.category" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="t-price">Price ($)</label>
            <input id="t-price" class="form-control" type="number" min="0" step="0.01" v-model.number="testForm.price" />
          </div>
          <div class="form-group">
            <label class="form-label" for="t-turn">Turnaround (minutes)</label>
            <input id="t-turn" class="form-control" type="number" min="0" v-model.number="testForm.turnaround_time" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="t-status">Status</label>
          <select id="t-status" class="form-control form-select" v-model="testForm.status">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showTestForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveTest" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editingTest ? 'Save Changes' : 'Add Test' }}
        </button>
      </template>
    </AppModal>

    <!-- Request detail / result modal -->
    <AppModal v-model="showRequest" :title="currentRequest?.request_number || 'Lab Request'">
      <LoadingState v-if="requestLoading" text="Loading request…" :rows="3" />
      <template v-else-if="currentRequest">
        <div class="view-grid">
          <div class="view-field">
            <span class="view-label">Patient</span>
            <span class="view-value">{{ currentRequest.patient?.name || '—' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Doctor</span>
            <span class="view-value">{{ currentRequest.doctor?.name || '—' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Status</span>
            <span class="view-value"><StatusBadge :status="statusLabel(currentRequest.status)" /></span>
          </div>
          <div class="view-field">
            <span class="view-label">Priority</span>
            <span class="view-value"><span class="badge" :class="priorityClass(currentRequest.priority)">{{ statusLabel(currentRequest.priority) }}</span></span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="profile-section">
          <h4>Tests</h4>
          <ul class="record-list" v-if="currentRequest.tests?.length">
            <li v-for="t in currentRequest.tests" :key="t.id">{{ t.name || t.test_name || '—' }}</li>
          </ul>
          <p v-else class="muted">{{ currentRequest.test_type || 'No tests recorded.' }}</p>
        </div>
        <div class="profile-section">
          <h4>Results</h4>
          <template v-if="currentRequest.results?.length">
            <div v-for="res in currentRequest.results" :key="res.id" class="result-row">
              <div class="strong">{{ res.result }}</div>
              <div class="muted" style="font-size: 12.5px">{{ res.test_name || res.test?.name || '' }} {{ res.unit ? `(${res.unit})` : '' }}</div>
              <div v-if="res.notes" class="muted" style="font-size: 12.5px">{{ res.notes }}</div>
            </div>
          </template>
          <p v-else class="muted">No results submitted yet.</p>
        </div>

        <template v-if="!['completed', 'cancelled'].includes(String(currentRequest.status || '').toLowerCase())">
          <hr class="divider" />
          <div class="profile-section">
            <h4>Submit result</h4>
            <div class="form-group">
              <label class="form-label" for="res-value">Result value</label>
              <input id="res-value" class="form-control" v-model="resultForm.value" placeholder="e.g. 5.2" />
            </div>
            <div class="grid grid-2">
              <div class="form-group">
                <label class="form-label" for="res-unit">Unit</label>
                <input id="res-unit" class="form-control" v-model="resultForm.unit" placeholder="e.g. x10^9/L" />
              </div>
              <div class="form-group">
                <label class="form-label" for="res-ref">Reference range</label>
                <input id="res-ref" class="form-control" v-model="resultForm.reference_range" />
              </div>
            </div>
            <div class="form-group">
              <label class="form-label" for="res-notes">Notes</label>
              <textarea id="res-notes" class="form-control" rows="2" v-model="resultForm.notes"></textarea>
            </div>
            <button type="button" class="btn btn-primary" :disabled="saving" @click="submitResult">
              <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
              <i v-else class="bi bi-check2" aria-hidden="true"></i>
              Submit Result
            </button>
          </div>
        </template>
      </template>
    </AppModal>

    <!-- Delete confirmations -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete request?"
      :message="`This will permanently delete request ${deleteTarget?.request_number || `#${deleteTarget?.id}`}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
    <ConfirmDialog
      v-model="showDeleteTest"
      title="Delete test?"
      :message="`This will permanently delete ${deleteTestTarget?.name || 'this test'} from the catalog. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDeleteTest"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useLaboratoryStore } from '../../stores/laboratoryStore'
import { usePatientStore } from '../../stores/patientStore'
import { useDoctorStore } from '../../stores/doctorStore'
import { getInitials, formatDate, formatCurrency } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()
const laboratoryStore = useLaboratoryStore()
const patientStore = usePatientStore()
const doctorStore = useDoctorStore()

const requestStatusOptions = ['pending', 'in_progress', 'completed', 'cancelled']

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const priorityClass = (p) => {
  const v = String(p || '').toLowerCase()
  if (v === 'urgent') return 'badge-warning'
  if (v === 'stat') return 'badge-danger'
  return 'badge-muted'
}

const active = ref('requests')
const view = ref('table')
const search = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const PER_PAGE = 20

const tests = ref([])
const testsLoading = ref(false)
const patients = ref([])
const doctors = ref([])

const saving = ref(false)
const requestLoading = ref(false)
const showRequestForm = ref(false)
const showTestForm = ref(false)
const showRequest = ref(false)
const showDelete = ref(false)
const showDeleteTest = ref(false)
const editingRequest = ref(null)
const editingTest = ref(null)
const currentRequest = ref(null)
const deleteTarget = ref(null)
const deleteTestTarget = ref(null)
const errors = ref({})

const requestForm = ref(blankRequest())
const testForm = ref(blankTest())
const resultForm = ref({ value: '', unit: '', reference_range: '', notes: '' })

function blankRequest() {
  return { patient_id: '', doctor_id: '', priority: 'normal', test_ids: [], notes: '' }
}

function blankTest() {
  return { name: '', code: '', category: '', price: null, turnaround_time: null, status: 'active' }
}

function switchTab(tab) {
  active.value = tab
  if (tab === 'tests' && tests.value.length === 0) loadTests()
}

function openRequestForm(r) {
  editingRequest.value = r ? r.id : null
  requestForm.value = r
    ? {
        patient_id: r.patient_id || r.patient?.id || '',
        doctor_id: r.doctor_id || r.doctor?.id || '',
        priority: r.priority || 'normal',
        test_ids: r.tests?.map((t) => t.id).filter(Boolean) || [],
        notes: r.notes || '',
      }
    : blankRequest()
  errors.value = {}
  showRequestForm.value = true
}

async function saveRequest() {
  if (saving.value) return
  const errs = {}
  if (!requestForm.value.patient_id) errs.patient_id = 'Please select a patient'
  if (!requestForm.value.test_ids.length) errs.test_ids = 'Select at least one test'
  errors.value = errs
  if (Object.keys(errs).length) return
  saving.value = true
  try {
    const payload = {
      patient_id: requestForm.value.patient_id,
      doctor_id: requestForm.value.doctor_id || null,
      priority: requestForm.value.priority,
      test_ids: requestForm.value.test_ids,
      notes: requestForm.value.notes,
    }
    if (editingRequest.value) {
      await laboratoryStore.editRequest(editingRequest.value, payload)
      toast.success('Request updated successfully')
    } else {
      await laboratoryStore.addRequest(payload)
      toast.success('Lab request created')
    }
    showRequestForm.value = false
    currentPage.value = 1
    loadRequests()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

async function openRequest(r) {
  currentRequest.value = null
  showRequest.value = true
  requestLoading.value = true
  resultForm.value = { value: '', unit: '', reference_range: '', notes: '' }
  try {
    currentRequest.value = await laboratoryStore.fetchRequest(r.id)
  } catch (error) {
    toast.error(error.message)
    currentRequest.value = r
  } finally {
    requestLoading.value = false
  }
}

async function submitResult() {
  if (saving.value) return
  if (!resultForm.value.value) {
    toast.error('Result value is required')
    return
  }
  saving.value = true
  try {
    await laboratoryStore.submitResult(currentRequest.value.id, {
      result: resultForm.value.value,
      unit: resultForm.value.unit,
      reference_range: resultForm.value.reference_range,
      notes: resultForm.value.notes,
      status: 'completed',
    })
    toast.success('Result submitted')
    showRequest.value = false
    currentPage.value = 1
    loadRequests()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openDelete(r) {
  deleteTarget.value = r
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await laboratoryStore.removeRequest(deleteTarget.value.id)
    toast.success('Request deleted')
    showDelete.value = false
    deleteTarget.value = null
    loadRequests()
  } catch (error) {
    toast.error(error.message)
  }
}

function openTestForm(t) {
  editingTest.value = t ? t.id : null
  testForm.value = t
    ? {
        name: t.name || '',
        code: t.code || '',
        category: t.category || '',
        price: t.price,
        turnaround_time: t.turnaround_time,
        status: t.status || 'active',
      }
    : blankTest()
  errors.value = {}
  showTestForm.value = true
}

async function saveTest() {
  if (saving.value) return
  if (!testForm.value.name.trim()) {
    errors.value = { tname: 'Test name is required' }
    return
  }
  saving.value = true
  try {
    const payload = {
      name: testForm.value.name,
      code: testForm.value.code,
      category: testForm.value.category,
      price: testForm.value.price,
      turnaround_time: testForm.value.turnaround_time,
      status: testForm.value.status,
    }
    if (editingTest.value) {
      await laboratoryStore.editTest(editingTest.value, payload)
      toast.success('Test updated successfully')
    } else {
      await laboratoryStore.addTest(payload)
      toast.success('Test added to catalog')
    }
    showTestForm.value = false
    loadTests()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openDeleteTest(t) {
  deleteTestTarget.value = t
  showDeleteTest.value = true
}

async function confirmDeleteTest() {
  try {
    await laboratoryStore.removeTest(deleteTestTarget.value.id)
    toast.success(`${deleteTestTarget.value.name} deleted`)
    showDeleteTest.value = false
    deleteTestTarget.value = null
    loadTests()
  } catch (error) {
    toast.error(error.message)
  }
}

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value))

function onFilterChange() {
  currentPage.value = 1
  loadRequests()
}

const loadRequests = async () => {
  try {
    await laboratoryStore.fetchRequests({
      search: search.value,
      status: filterStatus.value,
      page: currentPage.value,
      per_page: PER_PAGE,
    })
  } catch (error) {
    toast.error(error.message)
  }
}

const loadTests = async () => {
  testsLoading.value = true
  try {
    await laboratoryStore.fetchTests({ per_page: 100 })
    tests.value = laboratoryStore.tests
  } catch (error) {
    toast.error(error.message)
  } finally {
    testsLoading.value = false
  }
}

function goPage(page) {
  currentPage.value = page
  loadRequests()
}

let searchTimer = null
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    loadRequests()
  }, 300)
})

const loadFormData = async () => {
  try {
    await Promise.all([
      patientStore.fetchPatients({ per_page: 100, page: 1 }),
      doctorStore.fetchDoctors({ per_page: 100, page: 1 }),
    ])
    patients.value = patientStore.list
    doctors.value = doctorStore.list
  } catch (error) {
    toast.error(error.message)
  }
}

onMounted(() => {
  loadRequests()
  loadFormData()
})

const start = computed(() => (laboratoryStore.pagination.total === 0 ? 0 : (laboratoryStore.pagination.current_page - 1) * laboratoryStore.pagination.per_page + 1))
const end = computed(() => Math.min(laboratoryStore.pagination.current_page * laboratoryStore.pagination.per_page, laboratoryStore.pagination.total))

const pendingCount = computed(() => laboratoryStore.requests.filter((r) => String(r.status || '').toLowerCase() === 'pending').length)
const completedCount = computed(() => laboratoryStore.requests.filter((r) => String(r.status || '').toLowerCase() === 'completed').length)

const metricCards = computed(() => [
  { id: 'total-requests', label: 'Total Requests', value: laboratoryStore.pagination.total, icon: 'bi bi-clipboard2-pulse', color: 'var(--primary)' },
  { id: 'pending', label: 'Pending', value: pendingCount.value, icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'completed', label: 'Completed', value: completedCount.value, icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'catalog-tests', label: 'Catalog Tests', value: tests.value.length, icon: 'bi bi-eyedropper', color: 'var(--purple)' },
])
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

.check-group {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.6rem;
  max-height: 180px;
  overflow-y: auto;
}

.check-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 13.5px;
  cursor: pointer;
}

.view-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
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

.profile-section h4 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.profile-section p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.55;
}

.record-list {
  margin: 0;
  padding-left: 1.1rem;
  font-size: 13.5px;
  color: var(--text-strong);
}

.record-list li {
  margin-bottom: 3px;
}

.result-row {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.55rem 0.75rem;
  margin-bottom: 0.45rem;
  background: var(--surface-2);
}
</style>
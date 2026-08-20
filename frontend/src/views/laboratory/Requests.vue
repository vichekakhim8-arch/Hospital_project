<template>
  <div class="page">
    <PageHeader title="Sample Requests" subtitle="Track and process laboratory test requests.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          New Request
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="laboratory-requests-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search patient or test…" label="Search requests" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option value="pending">Pending</option>
        <option value="in_progress">In Progress</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <select class="form-select" v-model="filterPriority" aria-label="Filter by priority" @change="currentPage = 1">
        <option value="">All Priorities</option>
        <option value="routine">Routine</option>
        <option value="urgent">Urgent</option>
        <option value="stat">Stat</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" text="Loading requests…" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Test</th>
              <th>Doctor</th>
              <th>Requested</th>
              <th>Status</th>
              <th>Priority</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in requests" :key="r.id">
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ initials(r.patient?.name) }}</div>
                  <div>
                    <div class="name">{{ r.patient?.name || '—' }}</div>
                    <div class="meta">{{ r.request_number || `#${r.id}` }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Test">
                <div>{{ r.lab_test?.name || '—' }}</div>
                <div class="meta muted">{{ r.lab_test?.code || '' }}</div>
              </td>
              <td data-label="Doctor"><span class="muted">{{ r.doctor?.name || '—' }}</span></td>
              <td data-label="Requested"><span class="muted">{{ formatDate(r.requested_date) }}</span></td>
              <td data-label="Status">
                <select class="form-control form-select status-select" :value="r.status" @change="changeStatus(r, $event.target.value)">
                  <option value="pending">Pending</option>
                  <option value="in_progress">In Progress</option>
                  <option value="completed">Completed</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </td>
              <td data-label="Priority">
                <span class="badge" :class="priorityClass(r.priority)">{{ priorityLabel(r.priority) }}</span>
              </td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton
                    v-if="!r.result"
                    icon="bi bi-clipboard2-check"
                    label="Submit result"
                    @click="openResult(r)"
                  />
                  <IconButton icon="bi bi-trash" label="Delete request" tone="danger" @click="openDelete(r)" />
                </div>
              </td>
            </tr>
            <tr v-if="requests.length === 0">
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
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} requests</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" title="New Lab Request">
      <form @submit.prevent="saveRequest" novalidate>
        <div class="form-group">
          <label class="form-label" for="r-patient">Patient</label>
          <select id="r-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
            <option value="" disabled>Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-test">Laboratory test</label>
          <select id="r-test" class="form-control form-select" :class="{ 'is-invalid': errors.lab_test_id }" v-model="form.lab_test_id">
            <option value="" disabled>Select a test…</option>
            <option v-for="t in labTests" :key="t.id" :value="t.id">{{ t.name }} ({{ t.code }})</option>
          </select>
          <div v-if="errors.lab_test_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.lab_test_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="r-priority">Priority</label>
            <select id="r-priority" class="form-control form-select" v-model="form.priority">
              <option value="routine">Routine</option>
              <option value="urgent">Urgent</option>
              <option value="stat">Stat</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="r-doctor">Doctor (optional)</label>
            <select id="r-doctor" class="form-control form-select" v-model="form.doctor_id">
              <option value="">None</option>
              <option v-for="d in doctors" :key="d.id" :value="d.id">{{ d.name }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-notes">Notes</label>
          <textarea id="r-notes" class="form-control" v-model="form.notes" rows="2" placeholder="Optional notes for the laboratory"></textarea>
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

    <AppModal v-model="showResultForm" :title="`Submit Result — ${resultTarget?.patient?.name || ''}`">
      <form novalidate>
        <div class="form-group">
          <label class="form-label" for="res-data">Result data (JSON key/value)</label>
          <textarea id="res-data" class="form-control mono" :class="{ 'is-invalid': errors.result_data }" v-model="resultForm.result_data" rows="5" placeholder='{"WBC": "7.2", "RBC": "4.9"}'></textarea>
          <div v-if="errors.result_data" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.result_data }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="res-date">Result date</label>
            <input id="res-date" class="form-control" type="date" v-model="resultForm.result_date" />
          </div>
          <div class="form-group">
            <label class="form-label" for="res-status">Status</label>
            <select id="res-status" class="form-control form-select" v-model="resultForm.status">
              <option value="normal">Normal</option>
              <option value="abnormal">Abnormal</option>
              <option value="completed">Completed</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="res-notes">Notes</label>
          <textarea id="res-notes" class="form-control" v-model="resultForm.notes" rows="2" placeholder="Optional result notes"></textarea>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showResultForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="submitResult" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Submit Result
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete request?"
      :message="`This will permanently remove request ${deleteTarget?.request_number || deleteTarget?.id || ''}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useLaboratoryStore } from '../../stores/laboratoryStore'
import { laboratoryService } from '../../services/laboratoryService'
import { appointmentService } from '../../services/appointmentService'
import { formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()
const labStore = useLaboratoryStore()

const search = ref('')
const filterStatus = ref('')
const filterPriority = ref('')
const currentPage = ref(1)

const saving = ref(false)
const loading = ref(false)
const showForm = ref(false)
const showResultForm = ref(false)
const showDelete = ref(false)
const resultTarget = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const patients = ref([])
const doctors = ref([])
const labTests = ref([])

const requests = computed(() => labStore.requests)
const total = computed(() => labStore.pagination.total)
const totalPages = computed(() => labStore.pagination.last_page || 1)
const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * labStore.pagination.per_page + 1))
const end = computed(() => Math.min(currentPage.value * labStore.pagination.per_page, total.value))

const countBy = (status) => labStore.requests.filter((r) => r.status === status).length

const metricCards = computed(() => [
  { id: 'pending', label: 'Pending', value: countBy('pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'in-progress', label: 'In Progress', value: countBy('in_progress'), icon: 'bi bi-arrow-repeat', color: 'var(--info)' },
  { id: 'completed', label: 'Completed', value: countBy('completed'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'total-requests', label: 'Total Requests', value: total.value, icon: 'bi bi-file-earmark-medical', color: 'var(--primary)' },
])

const load = async () => {
  loading.value = true
  try {
    await labStore.fetchRequests({
      page: currentPage.value,
      search: search.value || undefined,
      status: filterStatus.value || undefined,
      priority: filterPriority.value || undefined,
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

const form = ref(blankForm())

function blankForm() {
  return { patient_id: '', doctor_id: '', lab_test_id: '', priority: 'routine', notes: '' }
}

function openForm() {
  form.value = blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Select a patient'
  if (!form.value.lab_test_id) errs.lab_test_id = 'Select a test'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveRequest() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    await labStore.addRequest({
      patient_id: form.value.patient_id,
      doctor_id: form.value.doctor_id || undefined,
      lab_test_id: form.value.lab_test_id,
      priority: form.value.priority,
      notes: form.value.notes,
    })
    toast.success('Lab request added successfully')
    showForm.value = false
    currentPage.value = 1
    await load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

const resultForm = ref(blankResultForm())

function blankResultForm() {
  return { result_data: '', result_date: new Date().toISOString().slice(0, 10), status: 'normal', notes: '' }
}

function openResult(r) {
  resultTarget.value = r
  resultForm.value = blankResultForm()
  errors.value = {}
  showResultForm.value = true
}

async function submitResult() {
  if (saving.value) return
  let parsed
  try {
    parsed = JSON.parse(resultForm.value.result_data || '{}')
  } catch (error) {
    errors.value = { result_data: 'Result data must be valid JSON, e.g. {"WBC": "7.2"}' }
    toast.error('Result data must be valid JSON')
    return
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    errors.value = { result_data: 'Result data must be a JSON object' }
    toast.error('Result data must be a JSON object')
    return
  }
  saving.value = true
  try {
    await labStore.submitResult(resultTarget.value.id, {
      result_data: parsed,
      result_date: resultForm.value.result_date,
      status: resultForm.value.status,
      notes: resultForm.value.notes,
    })
    toast.success('Result submitted successfully')
    showResultForm.value = false
    await load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

async function changeStatus(r, status) {
  if (r.status === status) return
  try {
    await labStore.editRequest(r.id, { status })
    toast.success(`Request marked as ${statusLabel(status)}`)
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

function openDelete(r) {
  deleteTarget.value = r
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await labStore.removeRequest(deleteTarget.value.id)
    toast.success('Request deleted')
    showDelete.value = false
    deleteTarget.value = null
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

const priorityLabel = (p) => ({ routine: 'Routine', urgent: 'Urgent', stat: 'Stat' }[p] || p || '—')
const statusLabel = (s) =>
  ({ pending: 'Pending', in_progress: 'In Progress', completed: 'Completed', cancelled: 'Cancelled' }[s] || s || '—')

const priorityClass = (p) =>
  ({ routine: 'badge-info', urgent: 'badge-warning', stat: 'badge-danger' }[p] || 'badge-muted')

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value || filterPriority.value))

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  filterPriority.value = ''
  currentPage.value = 1
}

const initials = (name) => (name || 'NA').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'NA'

onMounted(async () => {
  load()
  try {
    const res = await laboratoryService.getPatients({ per_page: 50 })
    patients.value = res?.data?.data ?? res?.data ?? []
  } catch (error) {
    toast.error(error.message)
  }
  try {
    const res = await appointmentService.getDoctorsByDepartment()
    doctors.value = res?.data ?? res ?? []
  } catch (error) {
    toast.error(error.message)
  }
  try {
    const res = await labStore.fetchTests({ per_page: 100, status: 'active' })
    labTests.value = res
  } catch (error) {
    toast.error(error.message)
  }
  try {
    const res = await laboratoryService.getPatients({ per_page: 50 })
    patients.value = res?.data?.data ?? res?.data ?? []
  } catch (error) {
    toast.error(error.message)
  }
  try {
    const res = await appointmentService.getDoctorsByDepartment()
    doctors.value = res?.data ?? res ?? []
  } catch (error) {
    toast.error(error.message)
  }
})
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

.status-select {
  min-width: 130px;
  padding: 0.3rem 0.5rem;
  font-size: 12.5px;
  font-weight: 600;
}

.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 13px;
}
</style>
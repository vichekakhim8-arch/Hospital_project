<template>
  <div class="page">
    <PageHeader title="Patients" subtitle="Manage patient records, admissions and history.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-person-plus" aria-hidden="true"></i>
          Add Patient
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid v-if="!loading && !error" :cards="metricCards" storage-key="admin-patients-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name, ID or phone…" label="Search patients" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <select class="form-select" v-model="filterDept" aria-label="Filter by department" @change="currentPage = 1">
        <option value="">All Departments</option>
        <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="patients" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchPatients" />

      <template v-else-if="view === 'table'">
        <div v-if="pagedPatients.length" class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Patient</th>
                <th>ID</th>
                <th>Age / Gender</th>
                <th>Department</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Last Visit</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in pagedPatients" :key="p.id ?? p.name">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar">{{ initials(p.name) }}</div>
                    <div>
                      <div class="name">{{ p.name || '–' }}</div>
                      <div class="meta">{{ p.blood || '–' }} &middot; {{ p.condition || '–' }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="ID"><span class="muted">#{{ p.id ?? '–' }}</span></td>
                <td data-label="Age / Gender">{{ p.age ?? '–' }} &middot; {{ p.gender || '–' }}</td>
                <td data-label="Department">{{ p.department || '–' }}</td>
                <td data-label="Contact"><span class="muted">{{ p.phone || '–' }}</span></td>
                <td data-label="Status"><StatusBadge :status="p.status" /></td>
                <td data-label="Last Visit"><span class="muted">{{ p.last_visit || p.lastVisit || '–' }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View patient" @click="openView(p)" />
                    <IconButton icon="bi bi-pencil" label="Edit patient" @click="openForm(p)" />
                    <IconButton icon="bi bi-trash" label="Delete patient" tone="danger" @click="openDelete(p)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="card-pad">
          <EmptyState icon="bi bi-people" title="No patients found" message="No patients match the current filters.">
            <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>
      </template>

      <template v-else>
        <div v-if="pagedPatients.length" class="card-pad">
          <div class="list-grid">
            <DataCard
              v-for="p in pagedPatients"
              :key="p.id ?? p.name"
              :avatar="initials(p.name)"
              :title="p.name || '–'"
              :subtitle="`${p.blood || '–'} &middot; ${p.condition || '–'}`"
              :id-tag="`Patient #${p.id ?? '–'}`"
              :status="p.status"
            >
              <div class="entity-meta"><i class="bi bi-gender-ambiguous" aria-hidden="true"></i><span>{{ p.gender || '–' }} &middot; {{ p.age ?? '–' }} yrs</span></div>
              <div class="entity-meta"><i class="bi bi-telephone" aria-hidden="true"></i><span>{{ p.phone || '–' }}</span></div>
              <div class="entity-meta"><i class="bi bi-droplet-half" aria-hidden="true"></i><span>Blood group</span><strong>{{ p.blood || '–' }}</strong></div>
              <div class="entity-meta"><i class="bi bi-hospital" aria-hidden="true"></i><span>{{ p.department || '–' }}</span></div>
              <div class="entity-meta"><i class="bi bi-clock-history" aria-hidden="true"></i><span>Last visit</span><strong>{{ p.last_visit || p.lastVisit || '–' }}</strong></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-eye" label="View patient" @click="openView(p)" />
                  <IconButton icon="bi bi-pencil" label="Edit patient" @click="openForm(p)" />
                  <IconButton icon="bi bi-trash" label="Delete patient" tone="danger" @click="openDelete(p)" />
                </div>
              </template>
            </DataCard>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-people" title="No patients found" message="No patients match the current filters.">
          <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </template>

      <div v-if="!loading && !error && totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} patients</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Patient' : 'Add Patient'">
      <div v-if="errors.form" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        {{ errors.form }}
      </div>
      <form @submit.prevent="savePatient" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="p-name">Full name</label>
            <input id="p-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Sarah Johnson" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="p-phone">Phone</label>
            <input id="p-phone" class="form-control" v-model="form.phone" placeholder="+1 555 0000" />
          </div>
        </div>

        <div class="grid grid-3">
          <div class="form-group">
            <label class="form-label" for="p-age">Age</label>
            <input id="p-age" class="form-control" type="number" min="0" max="120" v-model.number="form.age" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-gender">Gender</label>
            <select id="p-gender" class="form-control form-select" v-model="form.gender">
              <option>F</option>
              <option>M</option>
              <option>Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="p-blood">Blood type</label>
            <select id="p-blood" class="form-control form-select" v-model="form.blood">
              <option v-for="b in bloodTypes" :key="b" :value="b">{{ b }}</option>
            </select>
          </div>
        </div>

        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="p-condition">Condition / Diagnosis</label>
            <input id="p-condition" class="form-control" v-model="form.condition" placeholder="e.g. Hypertension" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-dept">Department</label>
            <select id="p-dept" class="form-control form-select" v-model="form.department">
              <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="p-status">Status</label>
          <select id="p-status" class="form-control form-select" v-model="form.status">
            <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="savePatient" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Patient' }}
        </button>
      </template>
    </AppModal>

    <AppModal v-model="showView" :title="`Patient #${viewing?.id || ''}`" size="lg">
      <div v-if="viewing" class="profile-view">
        <div class="profile-hero">
          <div class="avatar lg ring">{{ initials(viewing.name) }}</div>
          <div class="profile-id">
            <div class="profile-name">{{ viewing.name || '–' }}</div>
            <div class="profile-meta">{{ viewing.age ?? '–' }} yrs &middot; {{ viewing.gender || '–' }} &middot; {{ viewing.blood || '–' }} blood</div>
            <div class="profile-meta"><i class="bi bi-telephone" aria-hidden="true"></i> {{ viewing.phone || '–' }}</div>
          </div>
          <StatusBadge :status="viewing.status" />
        </div>
        <div class="divider"></div>
        <div class="profile-grid">
          <div class="profile-field">
            <span class="profile-label">Medical record #</span>
            <span class="profile-value">#{{ viewing.id ?? '–' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Department</span>
            <span class="profile-value">{{ viewing.department || '–' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Diagnosis</span>
            <span class="profile-value">{{ viewing.condition || '–' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Last visit</span>
            <span class="profile-value">{{ viewing.last_visit || viewing.lastVisit || '–' }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="profile-section">
          <h4>Medical history</h4>
          <div v-if="historyList.length" class="history-list">
            <div v-for="h in historyList" :key="h.id ?? h.date ?? h.created_at" class="history-item">
              <strong>{{ h.diagnosis ?? h.condition ?? h.title ?? '—' }}</strong>
              <span>{{ h.doctor_name ?? h.doctor ?? '' }}{{ (h.doctor_name ?? h.doctor) && (h.date ?? h.visited_at ?? h.created_at) ? ' · ' : '' }}{{ h.date ?? h.visited_at ?? h.created_at ?? '—' }}</span>
            </div>
          </div>
          <p v-else class="muted">No medical history on file.</p>
        </div>
        <div class="profile-section">
          <h4>Allergies</h4>
          <p class="muted">{{ viewing.allergies || 'None reported.' }}</p>
        </div>
      </div>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete patient?"
      :message="`This will permanently delete the record for ${deleteTarget?.name || 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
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
import StatusBadge from '../../components/common/StatusBadge.vue'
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
import { toDateKey, getInitials } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import {
  getPatients,
  getPatient,
  getPatientHistory,
  createPatient,
  updatePatient,
  deletePatient,
} from '../../services/patientService'

const toast = useToast()

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const search = ref('')
const filterStatus = ref('')
const filterDept = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const view = ref('table')

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const error = ref('')
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})
const historyList = ref([])

const patients = ref([])

const statusOptions = computed(() => [...new Set(patients.value.map((p) => p.status).filter(Boolean))])
const departments = computed(() => [...new Set(patients.value.map((p) => p.department).filter(Boolean))])

const form = ref(blankForm())

function blankForm() {
  return {
    id: null, name: '', age: null, gender: 'F', blood: 'O+',
    condition: '', department: departments.value[0] || '', phone: '', status: statusOptions.value[0] || '',
  }
}

const statusKey = (s) => String(s || '').trim().toLowerCase()

async function fetchPatients() {
  loading.value = true
  error.value = ''
  try {
    const res = await getPatients()
    const list = res?.data ?? res?.items ?? res ?? []
    patients.value = Array.isArray(list) ? list : []
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function openForm(p) {
  editing.value = p ? p.id ?? null : null
  form.value = p ? { ...p } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Patient name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function payload() {
  const f = form.value
  return {
    name: f.name,
    phone: f.phone,
    age: f.age,
    gender: f.gender,
    blood: f.blood,
    condition: f.condition,
    department: f.department,
    status: f.status,
  }
}

async function savePatient() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) {
      await updatePatient(editing.value, payload())
      toast.success('Patient updated successfully')
    } else {
      await createPatient(payload())
      toast.success('Patient added successfully')
    }
    showForm.value = false
    currentPage.value = 1
    await fetchPatients()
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

async function openView(p) {
  viewing.value = p
  historyList.value = []
  showView.value = true
  try {
    const res = await getPatient(p.id)
    const data = res?.data ?? res ?? {}
    if (data && typeof data === 'object') viewing.value = Object.assign({}, p, data)
  } catch (e) {
    viewing.value = p
  }
  try {
    const res = await getPatientHistory(p.id)
    const list = res?.data ?? res?.items ?? res ?? []
    historyList.value = Array.isArray(list) ? list : []
  } catch (e) {
    historyList.value = []
  }
}

function openDelete(p) {
  deleteTarget.value = p
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deletePatient(deleteTarget.value.id ?? deleteTarget.value.name)
    toast.success(`Patient ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchPatients()
  } catch (e) {
    toast.error(e.message)
  } finally {
    deleting.value = false
  }
}

const handleExport = () => {
  toast.info('Patient export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  filterDept.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value || filterDept.value || dateFilter.value))

const filtered = computed(() => {
  return patients.value.filter((p) => {
    const q = search.value.toLowerCase()
    const name = String(p.name || '')
    const phone = String(p.phone || '')
    const matchSearch = !q || name.toLowerCase().includes(q) || String(p.id ?? '').includes(q) || phone.includes(q)
    const matchStatus = !filterStatus.value || statusKey(p.status) === statusKey(filterStatus.value)
    const matchDept = !filterDept.value || p.department === filterDept.value
    const matchDate = !dateFilter.value || toDateKey(p.last_visit ?? p.lastVisit) === dateFilter.value
    return matchSearch && matchStatus && matchDept && matchDate
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedPatients = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const activeCount = computed(() => patients.value.filter((p) => statusKey(p.status) === 'active').length)
const pendingCount = computed(() => patients.value.filter((p) => statusKey(p.status) === 'pending').length)
const admittedCount = computed(() => patients.value.filter((p) => statusKey(p.status) === 'admitted').length)

const metricCards = computed(() => [
  { id: 'total-patients', label: 'Total Patients', value: patients.value.length, icon: 'bi bi-people-fill', color: 'var(--primary)' },
  { id: 'active-today', label: 'Active', value: activeCount.value, icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'pending-admission', label: 'Pending Admission', value: pendingCount.value, icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'admitted', label: 'Admitted', value: admittedCount.value, icon: 'bi bi-hospital', color: 'var(--teal)' },
])

const initials = (name) => getInitials(name)

watch([search, filterStatus, filterDept, dateFilter], () => {
  currentPage.value = 1
})

onMounted(fetchPatients)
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

.history-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.history-item {
  display: flex;
  flex-direction: column;
  gap: 1px;
  padding: 0.5rem 0.75rem;
  background: var(--surface-2);
  border-radius: var(--radius-sm);
  font-size: 13px;
}

.history-item span {
  color: var(--text-secondary);
  font-size: 12px;
}
</style>
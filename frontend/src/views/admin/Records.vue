<template>
  <div class="page">
    <PageHeader title="Medical Records" subtitle="Patient histories, diagnoses and notes.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-file-earmark-plus" aria-hidden="true"></i>
          New Record
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid v-if="!loading && !error" :cards="metricCards" storage-key="admin-records-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by patient, diagnosis or doctor…" label="Search records" />
      <select class="form-select" v-model="filterType" aria-label="Filter by type" @change="currentPage = 1">
        <option value="">All Types</option>
        <option v-for="t in typeOptions" :key="t" :value="t">{{ t }}</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="records" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchRecords" />

      <template v-else-if="view === 'table'">
        <div v-if="pagedRecords.length" class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Diagnosis</th>
                <th>Doctor</th>
                <th>Date</th>
                <th>Type</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in pagedRecords" :key="r.id ?? r.patient">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ ini(nameOf(r.patient)) }}</div>
                    <div class="name">{{ nameOf(r.patient) || '–' }}</div>
                  </div>
                </td>
                <td data-label="Diagnosis">{{ r.diagnosis || '–' }}</td>
                <td data-label="Doctor">{{ nameOf(r.doctor) || '–' }}</td>
                <td data-label="Date"><span class="muted">{{ r.date ?? r.record_date ?? '–' }}</span></td>
                <td data-label="Type"><span class="badge" :class="typeClass(r.type)">{{ r.type || '–' }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View record" @click="openView(r)" />
                    <IconButton icon="bi bi-pencil" label="Edit record" @click="openForm(r)" />
                    <IconButton icon="bi bi-trash" label="Delete record" tone="danger" @click="openDelete(r)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="card-pad">
          <EmptyState icon="bi bi-file-earmark-medical" title="No records found" message="No records match the current filters.">
            <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>
      </template>

      <template v-else>
        <div v-if="pagedRecords.length" class="card-pad">
          <div class="list-grid">
            <DataCard
              v-for="r in pagedRecords"
              :key="r.id ?? r.patient"
              :avatar="ini(nameOf(r.patient))"
              :title="nameOf(r.patient) || '–'"
              :subtitle="r.diagnosis || '–'"
              :id-tag="`Record #${r.id ?? '–'}`"
              :status="r.type"
              :status-class="typeClass(r.type)"
            >
              <div class="entity-meta"><i class="bi bi-person-badge" aria-hidden="true"></i><span>Doctor</span><strong>{{ nameOf(r.doctor) || '–' }}</strong></div>
              <div class="entity-meta"><i class="bi bi-calendar-event" aria-hidden="true"></i><span>Date</span><strong>{{ r.date ?? r.record_date ?? '–' }}</strong></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-eye" label="View record" @click="openView(r)" />
                  <IconButton icon="bi bi-pencil" label="Edit record" @click="openForm(r)" />
                  <IconButton icon="bi bi-trash" label="Delete record" tone="danger" @click="openDelete(r)" />
                </div>
              </template>
            </DataCard>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-file-earmark-medical" title="No records found" message="No records match the current filters.">
          <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </template>

      <div v-if="!loading && !error && totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} records</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Record' : 'New Record'">
      <div v-if="errors.form" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        {{ errors.form }}
      </div>
      <form @submit.prevent="saveRecord" novalidate>
        <div class="form-group">
          <label class="form-label" for="r-patient">Patient</label>
          <input id="r-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah Johnson" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="r-diagnosis">Diagnosis</label>
            <input id="r-diagnosis" class="form-control" v-model="form.diagnosis" placeholder="e.g. Hypertension" />
          </div>
          <div class="form-group">
            <label class="form-label" for="r-doctor">Doctor</label>
            <input id="r-doctor" class="form-control" v-model="form.doctor" placeholder="e.g. Dr. John Doe" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="r-date">Date</label>
            <input id="r-date" class="form-control" type="date" v-model="form.date" />
          </div>
          <div class="form-group">
            <label class="form-label" for="r-type">Type</label>
            <select id="r-type" class="form-control form-select" v-model="form.type">
              <option v-for="t in typeOptions" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-notes">Notes</label>
          <textarea id="r-notes" class="form-control" rows="3" v-model="form.notes" placeholder="Additional clinical notes…"></textarea>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveRecord" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Record' }}
        </button>
      </template>
    </AppModal>

    <AppModal v-model="showView" :title="`Record #${viewing?.id || ''}`">
      <div v-if="viewing" class="view-grid">
        <div class="view-field">
          <span class="view-label">Patient</span>
          <span class="view-value">{{ nameOf(viewing.patient) || '–' }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Diagnosis</span>
          <span class="view-value">{{ viewing.diagnosis || '–' }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Doctor</span>
          <span class="view-value">{{ nameOf(viewing.doctor) || '–' }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Date</span>
          <span class="view-value">{{ viewing.date ?? viewing.record_date ?? '–' }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Type</span>
          <span class="view-value"><span class="badge" :class="typeClass(viewing.type)">{{ viewing.type || '–' }}</span></span>
        </div>
      </div>
      <div class="divider"></div>
      <div class="profile-section">
        <h4>Notes</h4>
        <p class="muted">{{ viewing.notes || 'No additional notes on file.' }}</p>
      </div>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete record?"
      :message="`This will permanently delete the medical record for ${nameOf(deleteTarget?.patient) || 'this patient'}. This action cannot be undone.`"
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
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import { toDateKey, getInitials } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import {
  getMedicalRecords,
  createMedicalRecord,
  updateMedicalRecord,
  deleteMedicalRecord,
} from '../../services/medicalRecordService'

const toast = useToast()

const typeOptions = computed(() => [...new Set(records.value.map((r) => r.type).filter(Boolean))])

const view = ref('table')
const search = ref('')
const filterType = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8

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

const records = ref([])

const form = ref(blankForm())

const statusKey = (s) => String(s || '').trim().toLowerCase()

const nameOf = (v) => {
  if (v && typeof v === 'object') return v.name ?? v.full_name ?? ''
  return v ?? ''
}

function blankForm() {
  return { patient: '', diagnosis: '', doctor: '', date: '', type: typeOptions.value[0] || '', notes: '' }
}

async function fetchRecords() {
  loading.value = true
  error.value = ''
  try {
    const res = await getMedicalRecords()
    const list = res?.data ?? res?.items ?? res ?? []
    records.value = Array.isArray(list) ? list : []
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function openForm(r) {
  editing.value = r ? r.id ?? null : null
  form.value = r ? { ...r } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient.trim()) errs.patient = 'Patient name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function payload() {
  const f = form.value
  return {
    patient: f.patient,
    diagnosis: f.diagnosis,
    doctor: f.doctor,
    date: f.date,
    type: f.type,
    notes: f.notes,
  }
}

async function saveRecord() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) {
      await updateMedicalRecord(editing.value, payload())
      toast.success('Record updated successfully')
    } else {
      await createMedicalRecord(payload())
      toast.success('Record added successfully')
    }
    showForm.value = false
    currentPage.value = 1
    await fetchRecords()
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

function openView(r) {
  viewing.value = r
  showView.value = true
}

function openDelete(r) {
  deleteTarget.value = r
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deleteMedicalRecord(deleteTarget.value.id)
    toast.success(`Record for ${nameOf(deleteTarget.value.patient)} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchRecords()
  } catch (e) {
    toast.error(e.message)
  } finally {
    deleting.value = false
  }
}

const handleExport = () => {
  toast.info('Records export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterType.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterType.value || dateFilter.value))

const filtered = computed(() =>
  records.value.filter((r) => {
    const q = search.value.toLowerCase()
    const patient = nameOf(r.patient).toLowerCase()
    const diagnosis = String(r.diagnosis || '').toLowerCase()
    const doctor = nameOf(r.doctor).toLowerCase()
    const matchSearch = !q || patient.includes(q) || diagnosis.includes(q) || doctor.includes(q)
    const matchType = !filterType.value || statusKey(r.type) === statusKey(filterType.value)
    const matchDate = !dateFilter.value || toDateKey(r.date ?? r.record_date) === dateFilter.value
    return matchSearch && matchType && matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedRecords = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const typeClass = (t) => {
  const k = statusKey(t)
  if (k === 'emergency') return 'badge-danger'
  if (k === 'surgery') return 'badge-purple'
  return 'badge-info'
}

const currentMonthKey = computed(() => new Date().toISOString().slice(0, 7))
const thisMonthCount = computed(() =>
  records.value.filter((r) => toDateKey(r.date ?? r.record_date).startsWith(currentMonthKey.value)).length
)
const emergencyCount = computed(() => records.value.filter((r) => statusKey(r.type) === 'emergency').length)
const surgeryCount = computed(() => records.value.filter((r) => statusKey(r.type) === 'surgery').length)

const metricCards = computed(() => [
  { id: 'total-records', label: 'Total Records', value: records.value.length, icon: 'bi bi-file-medical', color: 'var(--primary)' },
  { id: 'this-month', label: 'This Month', value: thisMonthCount.value, icon: 'bi bi-journal-check', color: 'var(--success)' },
  { id: 'emergency', label: 'Emergency', value: emergencyCount.value, icon: 'bi bi-heart-pulse', color: 'var(--danger)' },
  { id: 'surgeries', label: 'Surgeries', value: surgeryCount.value, icon: 'bi bi-scissors', color: 'var(--warning)' },
])

const ini = (n) => getInitials(n)

watch([search, filterType, dateFilter], () => {
  currentPage.value = 1
})

onMounted(fetchRecords)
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
</style>
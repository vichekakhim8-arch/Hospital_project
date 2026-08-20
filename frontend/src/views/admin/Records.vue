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

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-records-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by patient, diagnosis or doctor…" label="Search records" />
      <select class="form-select" v-model="filterType" aria-label="Filter by type" @change="onFilterChange">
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

    <!-- Table / Card list -->
    <div class="card view-fade">
      <template v-if="view === 'table'">
        <LoadingState v-if="medicalStore.loading" text="Loading records…" :rows="4" />
        <div v-else class="table-wrap">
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
              <tr v-for="r in medicalStore.records" :key="r.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ getInitials(r.patient?.name) }}</div>
                    <div class="name">{{ r.patient?.name || '—' }}</div>
                  </div>
                </td>
                <td data-label="Diagnosis">{{ r.diagnosis || '—' }}</td>
                <td data-label="Doctor">{{ r.doctor?.name || '—' }}</td>
                <td data-label="Date"><span class="muted">{{ formatDate(r.record_date || r.created_at) }}</span></td>
                <td data-label="Type"><span class="badge" :class="typeClass(r.type)">{{ r.type || '—' }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View record" @click="openView(r)" />
                    <IconButton icon="bi bi-pencil" label="Edit record" @click="openForm(r)" />
                    <IconButton icon="bi bi-trash" label="Delete record" tone="danger" @click="openDelete(r)" />
                  </div>
                </td>
              </tr>
              <tr v-if="medicalStore.records.length === 0">
                <td colspan="6">
                  <EmptyState icon="bi bi-file-earmark-medical" title="No records found" message="Try adjusting your search or filters.">
                    <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <div v-else class="card-pad">
        <LoadingState v-if="medicalStore.loading" text="Loading records…" :rows="4" />
        <template v-else>
          <div class="list-grid">
            <DataCard
              v-for="r in medicalStore.records"
              :key="r.id"
              :avatar="getInitials(r.patient?.name)"
              :title="r.patient?.name || '—'"
              :subtitle="r.diagnosis || '—'"
              :id-tag="`Record #${r.id}`"
              :status="r.type"
              :status-class="typeClass(r.type)"
            >
              <div class="entity-meta"><i class="bi bi-person-badge" aria-hidden="true"></i><span>Doctor</span><strong>{{ r.doctor?.name || '—' }}</strong></div>
              <div class="entity-meta"><i class="bi bi-calendar-event" aria-hidden="true"></i><span>Date</span><strong>{{ formatDate(r.record_date || r.created_at) }}</strong></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-eye" label="View record" @click="openView(r)" />
                  <IconButton icon="bi bi-pencil" label="Edit record" @click="openForm(r)" />
                  <IconButton icon="bi bi-trash" label="Delete record" tone="danger" @click="openDelete(r)" />
                </div>
              </template>
            </DataCard>
          </div>
          <EmptyState v-if="medicalStore.records.length === 0" icon="bi bi-file-earmark-medical" title="No records found" message="Try adjusting your search or filters.">
            <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </template>
      </div>

      <!-- Pagination -->
      <div v-if="medicalStore.pagination.last_page > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ medicalStore.pagination.total }} records</span>
        <AppPagination :current-page="medicalStore.pagination.current_page" :total-pages="medicalStore.pagination.last_page" @change="goPage" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Record' : 'New Record'">
      <form @submit.prevent="saveRecord" novalidate>
        <div class="form-group">
          <label class="form-label" for="r-patient">Patient</label>
          <select id="r-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
            <option value="">Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }} <template v-if="p.patient_number">(#{{ p.patient_number }})</template></option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="r-doctor">Doctor</label>
            <select id="r-doctor" class="form-control form-select" v-model="form.doctor_id">
              <option value="">Unassigned</option>
              <option v-for="doc in doctors" :key="doc.id" :value="doc.id">{{ doc.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="r-date">Record date</label>
            <input id="r-date" class="form-control" type="date" v-model="form.record_date" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-diagnosis">Diagnosis</label>
          <input id="r-diagnosis" class="form-control" v-model="form.diagnosis" placeholder="e.g. Hypertension" />
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="r-type">Type</label>
            <select id="r-type" class="form-control form-select" v-model="form.type">
              <option v-for="t in typeOptions" :key="t" :value="t">{{ t }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="r-status">Status</label>
            <select id="r-status" class="form-control form-select" v-model="form.status">
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-symptoms">Symptoms</label>
          <textarea id="r-symptoms" class="form-control" rows="2" v-model="form.symptoms" placeholder="Reported symptoms…"></textarea>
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

    <!-- View modal -->
    <AppModal v-model="showView" :title="`Record #${viewing?.id || ''}`">
      <LoadingState v-if="viewLoading" text="Loading record…" :rows="3" />
      <template v-else-if="viewing">
        <div class="view-grid">
          <div class="view-field">
            <span class="view-label">Patient</span>
            <span class="view-value">{{ viewing.patient?.name || '—' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Doctor</span>
            <span class="view-value">{{ viewing.doctor?.name || '—' }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Date</span>
            <span class="view-value">{{ formatDate(viewing.record_date || viewing.created_at) }}</span>
          </div>
          <div class="view-field">
            <span class="view-label">Type</span>
            <span class="view-value"><span class="badge" :class="typeClass(viewing.type)">{{ viewing.type || '—' }}</span></span>
          </div>
          <div class="view-field">
            <span class="view-label">Status</span>
            <span class="view-value"><StatusBadge :status="statusLabel(viewing.status)" /></span>
          </div>
          <div class="view-field">
            <span class="view-label">Diagnosis</span>
            <span class="view-value">{{ viewing.diagnosis || '—' }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="profile-section">
          <h4>Symptoms</h4>
          <p class="muted">{{ viewing.symptoms || 'No symptoms recorded.' }}</p>
        </div>
        <div class="profile-section">
          <h4>Notes</h4>
          <p class="muted">{{ viewing.notes || 'No additional notes on file.' }}</p>
        </div>
        <template v-if="viewing.diagnoses?.length">
          <div class="divider"></div>
          <div class="profile-section">
            <h4>Diagnoses</h4>
            <ul class="record-list">
              <li v-for="dg in viewing.diagnoses" :key="dg.id">{{ dg.name }} <span class="muted">({{ dg.status || '—' }})</span></li>
            </ul>
          </div>
        </template>
        <template v-if="viewing.prescriptions?.length">
          <div class="divider"></div>
          <div class="profile-section">
            <h4>Prescriptions</h4>
            <ul class="record-list">
              <li v-for="pr in viewing.prescriptions" :key="pr.id">{{ pr.medicine_name || pr.medicine?.name || '—' }} &middot; {{ pr.dosage || '—' }}</li>
            </ul>
          </div>
        </template>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete record?"
      :message="`This will permanently delete the medical record for ${deleteTarget?.patient?.name || 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useMedicalStore } from '../../stores/medicalStore'
import { usePatientStore } from '../../stores/patientStore'
import { useDoctorStore } from '../../stores/doctorStore'
import { getInitials, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'

const toast = useToast()
const medicalStore = useMedicalStore()
const patientStore = usePatientStore()
const doctorStore = useDoctorStore()

const typeOptions = ['Consultation', 'Emergency', 'Surgery']

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const view = ref('table')
const search = ref('')
const filterType = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const PER_PAGE = 20

const patients = ref([])
const doctors = ref([])

const saving = ref(false)
const viewLoading = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const form = ref(blankForm())

function blankForm() {
  return { patient_id: '', doctor_id: '', record_date: new Date().toISOString().slice(0, 10), diagnosis: '', type: typeOptions[0], status: 'ongoing', symptoms: '', notes: '' }
}

function openForm(r) {
  editing.value = r ? r.id : null
  form.value = r
    ? {
        patient_id: r.patient_id || r.patient?.id || '',
        doctor_id: r.doctor_id || r.doctor?.id || '',
        record_date: (r.record_date || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
        diagnosis: r.diagnosis || '',
        type: r.type || typeOptions[0],
        status: r.status || 'ongoing',
        symptoms: r.symptoms || '',
        notes: r.notes || '',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Please select a patient'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveRecord() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      patient_id: form.value.patient_id,
      doctor_id: form.value.doctor_id || null,
      record_date: form.value.record_date,
      diagnosis: form.value.diagnosis,
      type: form.value.type,
      status: form.value.status,
      symptoms: form.value.symptoms,
      notes: form.value.notes,
    }
    if (editing.value) {
      await medicalStore.editRecord(editing.value, payload)
      toast.success('Record updated successfully')
    } else {
      await medicalStore.addRecord(payload)
      toast.success('Record added successfully')
    }
    showForm.value = false
    currentPage.value = 1
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

async function openView(r) {
  viewing.value = null
  showView.value = true
  viewLoading.value = true
  try {
    viewing.value = await medicalStore.fetchRecord(r.id)
  } catch (error) {
    toast.error(error.message)
    viewing.value = r
  } finally {
    viewLoading.value = false
  }
}

function openDelete(r) {
  deleteTarget.value = r
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await medicalStore.removeRecord(deleteTarget.value.id)
    toast.success(`Record for ${deleteTarget.value.patient?.name || 'patient'} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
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

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await medicalStore.fetchRecords({
      search: search.value,
      type: filterType.value,
      date: dateFilter.value,
      page: currentPage.value,
      per_page: PER_PAGE,
    })
  } catch (error) {
    toast.error(error.message)
  }
}

function goPage(page) {
  currentPage.value = page
  load()
}

let searchTimer = null
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    load()
  }, 300)
})

watch(dateFilter, () => {
  currentPage.value = 1
  load()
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
  load()
  loadFormData()
})

const start = computed(() => (medicalStore.pagination.total === 0 ? 0 : (medicalStore.pagination.current_page - 1) * medicalStore.pagination.per_page + 1))
const end = computed(() => Math.min(medicalStore.pagination.current_page * medicalStore.pagination.per_page, medicalStore.pagination.total))

const typeClass = (t) => {
  const v = String(t || '').toLowerCase()
  if (v === 'emergency') return 'badge-danger'
  if (v === 'surgery') return 'badge-purple'
  return 'badge-info'
}

const metricCards = computed(() => [
  { id: 'total-records', label: 'Total Records', value: medicalStore.pagination.total, icon: 'bi bi-file-medical', color: 'var(--primary)' },
  { id: 'ongoing', label: 'Ongoing', value: medicalStore.records.filter((r) => String(r.status || '').toLowerCase() === 'ongoing').length, icon: 'bi bi-journal-text', color: 'var(--warning)' },
  { id: 'critical', label: 'Critical', value: medicalStore.records.filter((r) => String(r.status || '').toLowerCase() === 'critical').length, icon: 'bi bi-exclamation-triangle', color: 'var(--danger)' },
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

.record-list {
  margin: 0;
  padding-left: 1.1rem;
  font-size: 13.5px;
  color: var(--text-strong);
}

.record-list li {
  margin-bottom: 3px;
}
</style>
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

    <!-- Table / Card list -->
    <div class="card view-fade">
      <template v-if="view === 'table'">
        <div class="table-wrap">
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
              <tr v-for="r in pagedRecords" :key="r.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ ini(r.patient) }}</div>
                    <div class="name">{{ r.patient }}</div>
                  </div>
                </td>
                <td data-label="Diagnosis">{{ r.diagnosis }}</td>
                <td data-label="Doctor">{{ r.doctor }}</td>
                <td data-label="Date"><span class="muted">{{ r.date }}</span></td>
                <td data-label="Type"><span class="badge" :class="typeClass(r.type)">{{ r.type }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View record" @click="openView(r)" />
                    <IconButton icon="bi bi-pencil" label="Edit record" @click="openForm(r)" />
                    <IconButton icon="bi bi-trash" label="Delete record" tone="danger" @click="openDelete(r)" />
                  </div>
                </td>
              </tr>
              <tr v-if="pagedRecords.length === 0">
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
        <div class="list-grid">
          <DataCard
            v-for="r in pagedRecords"
            :key="r.id"
            :avatar="ini(r.patient)"
            :title="r.patient"
            :subtitle="r.diagnosis"
            :id-tag="`Record #${r.id}`"
            :status="r.type"
            :status-class="typeClass(r.type)"
          >
            <div class="entity-meta"><i class="bi bi-person-badge" aria-hidden="true"></i><span>Doctor</span><strong>{{ r.doctor }}</strong></div>
            <div class="entity-meta"><i class="bi bi-calendar-event" aria-hidden="true"></i><span>Date</span><strong>{{ r.date }}</strong></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-eye" label="View record" @click="openView(r)" />
                <IconButton icon="bi bi-pencil" label="Edit record" @click="openForm(r)" />
                <IconButton icon="bi bi-trash" label="Delete record" tone="danger" @click="openDelete(r)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="pagedRecords.length === 0" icon="bi bi-file-earmark-medical" title="No records found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} records</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Record' : 'New Record'">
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
            <input id="r-date" class="form-control" v-model="form.date" placeholder="e.g. Aug 16" />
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

    <!-- View modal -->
    <AppModal v-model="showView" :title="`Record #${viewing?.id || ''}`">
      <div v-if="viewing" class="view-grid">
        <div class="view-field">
          <span class="view-label">Patient</span>
          <span class="view-value">{{ viewing.patient }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Diagnosis</span>
          <span class="view-value">{{ viewing.diagnosis }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Doctor</span>
          <span class="view-value">{{ viewing.doctor }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Date</span>
          <span class="view-value">{{ viewing.date }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Type</span>
          <span class="view-value"><span class="badge" :class="typeClass(viewing.type)">{{ viewing.type }}</span></span>
        </div>
      </div>
      <div class="divider"></div>
      <div class="profile-section">
        <h4>Notes</h4>
        <p class="muted">{{ viewing.notes || 'No additional notes on file.' }}</p>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete record?"
      :message="`This will permanently delete the medical record for ${deleteTarget?.patient || 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import { toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const typeOptions = ['Consultation', 'Emergency', 'Surgery']

const view = ref('table')
const search = ref('')
const filterType = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 6

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const records = ref([
  { id: 1, patient: 'Sarah Johnson', diagnosis: 'Hypertension', doctor: 'Dr. John Doe', date: 'Aug 16', type: 'Consultation', notes: 'Routine follow-up; blood pressure stable on current medication.' },
  { id: 2, patient: 'Michael Chen', diagnosis: 'Ischemic Stroke', doctor: 'Dr. Maria Garcia', date: 'Aug 15', type: 'Emergency', notes: 'Admitted to neurology ward for rehabilitation.' },
  { id: 3, patient: 'Robert Wilson', diagnosis: 'Femur Fracture', doctor: 'Dr. Ahmed Khan', date: 'Aug 14', type: 'Surgery', notes: 'Internal fixation completed; recovery on track.' },
  { id: 4, patient: 'Emily Davis', diagnosis: 'Type 1 Diabetes', doctor: 'Dr. Lucy Smith', date: 'Aug 12', type: 'Consultation', notes: 'Insulin regimen adjusted.' },
  { id: 5, patient: 'David Brown', diagnosis: 'Lung Tumor', doctor: 'Dr. Nina Patel', date: 'Aug 11', type: 'Surgery', notes: 'Biopsy scheduled for pathology review.' },
])

const form = ref(blankForm())

function blankForm() {
  return { patient: '', diagnosis: '', doctor: '', date: '', type: typeOptions[0], notes: '' }
}

function openForm(r) {
  editing.value = r ? r.id : null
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

function saveRecord() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = records.value.findIndex((x) => x.id === editing.value)
      if (i > -1) records.value[i] = { ...records.value[i], ...form.value }
      toast.success('Record updated successfully')
    } else {
      const id = Math.max(0, ...records.value.map((x) => x.id)) + 1
      records.value.unshift({ ...form.value, id })
      toast.success('Record added successfully')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

function openView(r) {
  viewing.value = r
  showView.value = true
}

function openDelete(r) {
  deleteTarget.value = r
  showDelete.value = true
}

function confirmDelete() {
  records.value = records.value.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Record for ${deleteTarget.value.patient} deleted`)
  showDelete.value = false
  deleteTarget.value = null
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
    const matchSearch = !q || r.patient.toLowerCase().includes(q) || r.diagnosis.toLowerCase().includes(q) || r.doctor.toLowerCase().includes(q)
    const matchType = !filterType.value || r.type === filterType.value
    const matchDate = !dateFilter.value || toDateKey(r.date) === dateFilter.value
    return matchSearch && matchType && matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedRecords = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const typeClass = (t) => (t === 'Emergency' ? 'badge-danger' : t === 'Surgery' ? 'badge-purple' : 'badge-info')

const metricCards = computed(() => [
  { id: 'total-records', label: 'Total Records', value: records.value.length, icon: 'bi bi-file-medical', color: 'var(--primary)' },
  { id: 'this-month', label: 'This Month', value: 142, icon: 'bi bi-journal-check', color: 'var(--success)' },
  { id: 'encrypted', label: 'Encrypted', value: '98%', icon: 'bi bi-lock', color: 'var(--warning)' },
])

const ini = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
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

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

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-patients-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name, ID or phone…" label="Search patients" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="onFilterChange">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <select class="form-select" v-model="filterGender" aria-label="Filter by gender" @change="onFilterChange">
        <option value="">All Genders</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
        <option value="other">Other</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="patients" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
      <template v-if="view === 'table'">
        <LoadingState v-if="patientStore.loading" text="Loading patients…" :rows="4" />
        <div v-else class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Patient</th>
                <th>ID</th>
                <th>Age / Gender</th>
                <th>Blood</th>
                <th>Contact</th>
                <th>Status</th>
                <th>Registered</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="p in patientStore.list" :key="p.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar">{{ getInitials(p.name) }}</div>
                    <div>
                      <div class="name">{{ p.name }}</div>
                      <div class="meta">{{ p.blood_type || '—' }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="ID"><span class="muted">#{{ p.patient_number || p.id }}</span></td>
                <td data-label="Age / Gender">{{ patientAge(p) }} &middot; {{ p.gender || '—' }}</td>
                <td data-label="Blood"><span class="muted">{{ p.blood_type || '—' }}</span></td>
                <td data-label="Contact"><span class="muted">{{ p.phone || '—' }}</span></td>
                <td data-label="Status"><StatusBadge :status="p.status" /></td>
                <td data-label="Registered"><span class="muted">{{ formatDate(p.created_at) }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View patient" @click="openView(p)" />
                    <IconButton icon="bi bi-pencil" label="Edit patient" @click="openForm(p)" />
                    <IconButton icon="bi bi-trash" label="Delete patient" tone="danger" @click="openDelete(p)" />
                  </div>
                </td>
              </tr>
              <tr v-if="patientStore.list.length === 0">
                <td colspan="8">
                  <EmptyState icon="bi bi-people" title="No patients found" message="Try adjusting your search or filters.">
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
            v-for="p in patientStore.list"
            :key="p.id"
            :avatar="getInitials(p.name)"
            :title="p.name"
            :subtitle="p.blood_type || '—'"
            :id-tag="`Patient #${p.patient_number || p.id}`"
            :status="p.status"
          >
            <div class="entity-meta"><i class="bi bi-gender-ambiguous" aria-hidden="true"></i><span>{{ p.gender || '—' }} &middot; {{ patientAge(p) }} yrs</span></div>
            <div class="entity-meta"><i class="bi bi-telephone" aria-hidden="true"></i><span>{{ p.phone || '—' }}</span></div>
            <div class="entity-meta"><i class="bi bi-droplet-half" aria-hidden="true"></i><span>Blood group</span><strong>{{ p.blood_type || '—' }}</strong></div>
            <div class="entity-meta"><i class="bi bi-clock-history" aria-hidden="true"></i><span>Registered</span><strong>{{ formatDate(p.created_at) }}</strong></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-eye" label="View patient" @click="openView(p)" />
                <IconButton icon="bi bi-pencil" label="Edit patient" @click="openForm(p)" />
                <IconButton icon="bi bi-trash" label="Delete patient" tone="danger" @click="openDelete(p)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="patientStore.list.length === 0" icon="bi bi-people" title="No patients found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>

      <!-- Pagination -->
      <div v-if="patientStore.pagination.last_page > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ patientStore.pagination.total }} patients</span>
        <AppPagination :current-page="patientStore.pagination.current_page" :total-pages="patientStore.pagination.last_page" @change="goPage" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Patient' : 'Add Patient'">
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
            <label class="form-label" for="p-dob">Date of birth</label>
            <input id="p-dob" class="form-control" type="date" v-model="form.date_of_birth" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-gender">Gender</label>
            <select id="p-gender" class="form-control form-select" v-model="form.gender">
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="p-blood">Blood type</label>
            <select id="p-blood" class="form-control form-select" v-model="form.blood_type">
              <option value="">—</option>
              <option v-for="b in bloodTypes" :key="b" :value="b">{{ b }}</option>
            </select>
          </div>
        </div>

        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="p-email">Email</label>
            <input id="p-email" class="form-control" type="email" v-model="form.email" placeholder="patient@email.com" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-address">Address</label>
            <input id="p-address" class="form-control" v-model="form.address" placeholder="Street, City" />
          </div>
        </div>

        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="p-emergency">Emergency contact</label>
            <input id="p-emergency" class="form-control" v-model="form.emergency_contact" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-insurance">Insurance number</label>
            <input id="p-insurance" class="form-control" v-model="form.insurance_number" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="p-allergies">Allergies</label>
          <input id="p-allergies" class="form-control" v-model="form.allergies" placeholder="e.g. Penicillin" />
        </div>

        <div class="form-group">
          <label class="form-label" for="p-notes">Notes</label>
          <textarea id="p-notes" class="form-control" rows="2" v-model="form.notes"></textarea>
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

    <!-- View modal -->
    <AppModal v-model="showView" :title="`Patient #${viewing?.patient_number || viewing?.id || ''}`" size="lg">
      <div v-if="viewing" class="profile-view">
        <div class="profile-hero">
          <div class="avatar lg ring">{{ getInitials(viewing.name) }}</div>
          <div class="profile-id">
            <div class="profile-name">{{ viewing.name }}</div>
            <div class="profile-meta">{{ patientAge(viewing) }} yrs &middot; {{ viewing.gender || '—' }} &middot; {{ viewing.blood_type || '—' }} blood</div>
            <div class="profile-meta"><i class="bi bi-telephone" aria-hidden="true"></i> {{ viewing.phone || '—' }}</div>
          </div>
          <StatusBadge :status="viewing.status" />
        </div>
        <div class="divider"></div>
        <div class="profile-grid">
          <div class="profile-field">
            <span class="profile-label">Patient number</span>
            <span class="profile-value">#{{ viewing.patient_number || viewing.id }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Email</span>
            <span class="profile-value">{{ viewing.email || '—' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Address</span>
            <span class="profile-value">{{ viewing.address || '—' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Registered</span>
            <span class="profile-value">{{ formatDate(viewing.created_at) }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="profile-section">
          <h4>Allergies</h4>
          <p class="muted">{{ viewing.allergies || 'None reported.' }}</p>
        </div>
        <div class="profile-section">
          <h4>Notes</h4>
          <p class="muted">{{ viewing.notes || 'No additional notes on file.' }}</p>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete patient?"
      :message="`This will permanently delete the record for ${deleteTarget?.name || 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { usePatientStore } from '../../stores/patientStore'
import { getInitials, formatDate } from '../../utils/formatters'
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
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'

const toast = useToast()
const patientStore = usePatientStore()

const statusOptions = ['Active', 'Admitted', 'Discharged', 'Pending']
const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']

const search = ref('')
const filterStatus = ref('')
const filterGender = ref('')
const currentPage = ref(1)
const view = ref('table')

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const PER_PAGE = 20

const form = ref(blankForm())

function blankForm() {
  return {
    id: null, name: '', email: '', phone: '', date_of_birth: '', gender: 'female', blood_type: '',
    address: '', emergency_contact: '', insurance_number: '', allergies: '', notes: '', status: 'Active',
  }
}

function openForm(p) {
  editing.value = p ? p.id : null
  form.value = p
    ? {
        id: p.id, name: p.name, email: p.email || '', phone: p.phone || '', date_of_birth: p.date_of_birth || '',
        gender: p.gender || 'female', blood_type: p.blood_type || '', address: p.address || '',
        emergency_contact: p.emergency_contact || '', insurance_number: p.insurance_number || '',
        allergies: p.allergies || '', notes: p.notes || '', status: p.status || 'Active',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Patient name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function savePatient() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    if (editing.value) {
      await patientStore.editPatient(editing.value, form.value)
      toast.success('Patient updated successfully')
    } else {
      await patientStore.addPatient(form.value)
      toast.success('Patient added successfully')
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

function openView(p) {
  viewing.value = p
  showView.value = true
}

function openDelete(p) {
  deleteTarget.value = p
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await patientStore.removePatient(deleteTarget.value.id)
    toast.success(`Patient ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
}

const handleExport = () => {
  toast.info('Patient export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  filterGender.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value || filterGender.value))

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await patientStore.fetchPatients({
      search: search.value,
      status: filterStatus.value,
      gender: filterGender.value,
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

onMounted(load)

const start = computed(() => (patientStore.pagination.total === 0 ? 0 : (patientStore.pagination.current_page - 1) * patientStore.pagination.per_page + 1))
const end = computed(() => Math.min(patientStore.pagination.current_page * patientStore.pagination.per_page, patientStore.pagination.total))

const patientAge = (p) => {
  if (!p?.date_of_birth) return '—'
  const dob = new Date(p.date_of_birth)
  if (Number.isNaN(dob.getTime())) return '—'
  const diff = Date.now() - dob.getTime()
  return Math.floor(diff / (1000 * 60 * 60 * 24 * 365.25))
}

const countByStatus = (s) => patientStore.list.filter((p) => p.status === s).length

const metricCards = computed(() => [
  { id: 'total-patients', label: 'Total Patients', value: patientStore.pagination.total, icon: 'bi bi-people-fill', color: 'var(--primary)' },
  { id: 'active', label: 'Active', value: countByStatus('Active'), icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'pending', label: 'Pending', value: countByStatus('Pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'admitted', label: 'Admitted', value: countByStatus('Admitted'), icon: 'bi bi-hospital', color: 'var(--purple)' },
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

/* Profile view */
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
</style>
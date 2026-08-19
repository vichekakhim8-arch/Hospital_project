<template>
  <div class="page">
    <PageHeader title="Doctors" subtitle="Manage physicians, specialties and availability.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-person-plus" aria-hidden="true"></i>
          Add Doctor
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-doctors-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name or specialty…" label="Search doctors" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <select class="form-select" v-model="filterDept" aria-label="Filter by department" @change="currentPage = 1">
        <option value="">All Departments</option>
        <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="doctors" />
    </div>

    <!-- Table -->
    <div v-if="view === 'table'" class="card view-fade">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>ID</th>
              <th>Specialty</th>
              <th>Department</th>
              <th>Status</th>
              <th class="text-right">Rating</th>
              <th class="text-right">Patients</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in pagedDoctors" :key="d.id">
              <td data-label="Doctor">
                <div class="cell-user">
                  <div class="avatar">{{ initials(d.name) }}</div>
                  <div>
                    <div class="name">{{ d.name }}</div>
                    <div class="meta">#{{ d.id }}</div>
                  </div>
                </div>
              </td>
              <td data-label="ID"><span class="muted">#{{ d.id }}</span></td>
              <td data-label="Specialty">{{ d.specialty }}</td>
              <td data-label="Department">{{ d.department }}</td>
              <td data-label="Status"><StatusBadge :status="d.status" /></td>
              <td data-label="Rating" class="text-right"><span class="strong"><i class="bi bi-star-fill" style="color: var(--warning)" aria-hidden="true"></i> {{ d.rating }}</span></td>
              <td data-label="Patients" class="text-right"><span class="muted">{{ d.patients }}</span></td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View profile" @click="openView(d)" />
                  <IconButton icon="bi bi-calendar" label="View schedule" @click="openSchedule(d)" />
                  <IconButton icon="bi bi-pencil" label="Edit doctor" @click="openForm(d)" />
                  <IconButton icon="bi bi-trash" label="Delete doctor" tone="danger" @click="openDelete(d)" />
                </div>
              </td>
            </tr>
            <tr v-if="pagedDoctors.length === 0">
              <td colspan="8">
                <EmptyState icon="bi bi-person-badge" title="No doctors found" message="Try adjusting your search or filters.">
                  <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                </EmptyState>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Doctor cards -->
    <div v-else class="list-grid view-fade">
      <DataCard
        v-for="d in pagedDoctors"
        :key="d.id"
        :avatar="initials(d.name)"
        :title="d.name"
        :subtitle="d.specialty"
        :id-tag="`Doctor #${d.id}`"
        :status="d.status"
      >
        <div class="entity-meta"><i class="bi bi-hospital" aria-hidden="true"></i><span>{{ d.department }}</span></div>
        <div class="entity-meta"><i class="bi bi-star-fill" style="color: var(--warning)" aria-hidden="true"></i><span>Rating</span><strong>{{ d.rating }}</strong></div>
        <div class="entity-meta"><i class="bi bi-people" aria-hidden="true"></i><span>Patients</span><strong>{{ d.patients }}</strong></div>
        <template #actions>
          <div class="row-actions">
            <IconButton icon="bi bi-eye" label="View profile" @click="openView(d)" />
            <IconButton icon="bi bi-calendar" label="View schedule" @click="openSchedule(d)" />
            <IconButton icon="bi bi-pencil" label="Edit doctor" @click="openForm(d)" />
            <IconButton icon="bi bi-trash" label="Delete doctor" tone="danger" @click="openDelete(d)" />
          </div>
        </template>
      </DataCard>
    </div>

    <div v-if="view === 'card' && filtered.length === 0" class="card card-pad">
      <EmptyState icon="bi bi-person-badge" title="No doctors found" message="Try adjusting your search or filters.">
        <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
      </EmptyState>
    </div>

    <!-- Pagination -->
    <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
      <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} doctors</span>
      <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Doctor' : 'Add Doctor'">
      <form @submit.prevent="saveDoctor" novalidate>
        <div class="form-group">
          <label class="form-label" for="dr-name">Full name</label>
          <input id="dr-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Dr. John Doe" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="dr-specialty">Specialty</label>
            <input id="dr-specialty" class="form-control" v-model="form.specialty" placeholder="e.g. Cardiologist" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-dept">Department</label>
            <select id="dr-dept" class="form-control form-select" v-model="form.department">
              <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-3">
          <div class="form-group">
            <label class="form-label" for="dr-status">Status</label>
            <select id="dr-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-rating">Rating</label>
            <input id="dr-rating" class="form-control" type="number" min="0" max="5" step="0.1" v-model.number="form.rating" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-patients">Patients</label>
            <input id="dr-patients" class="form-control" type="number" min="0" v-model.number="form.patients" />
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveDoctor" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Doctor' }}
        </button>
      </template>
    </AppModal>

    <!-- View modal -->
    <AppModal v-model="showView" :title="viewing ? viewing.name : 'Doctor'">
      <div v-if="viewing" class="profile-view">
        <div class="profile-hero">
          <div class="avatar lg ring">{{ initials(viewing.name) }}</div>
          <div class="profile-id">
            <div class="profile-name">{{ viewing.name }}</div>
            <div class="profile-meta">{{ viewing.specialty }} &middot; {{ viewing.department }}</div>
            <div class="profile-meta"><i class="bi bi-people" aria-hidden="true"></i> {{ viewing.patients }} patients</div>
          </div>
          <StatusBadge :status="viewing.status" />
        </div>
        <div class="divider"></div>
        <div class="profile-grid">
          <div class="profile-field">
            <span class="profile-label">Rating</span>
            <span class="profile-value"><i class="bi bi-star-fill" style="color: var(--warning)" aria-hidden="true"></i> {{ viewing.rating }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Department</span>
            <span class="profile-value">{{ viewing.department }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Specialty</span>
            <span class="profile-value">{{ viewing.specialty }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Patients</span>
            <span class="profile-value">{{ viewing.patients }}</span>
          </div>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete doctor?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this doctor'} from the roster. This action cannot be undone.`"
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
import StatusBadge from '../../components/common/StatusBadge.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'

const toast = useToast()

const departments = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Radiology', 'Oncology']
const statusOptions = ['On Duty', 'On Leave', 'Offline']

const search = ref('')
const filterStatus = ref('')
const filterDept = ref('')
const currentPage = ref(1)
const perPage = 6
const view = ref('table')

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const doctors = ref([
  { id: 1, name: 'Dr. John Doe', specialty: 'Cardiologist', department: 'Cardiology', status: 'On Duty', rating: 4.9, patients: 124 },
  { id: 2, name: 'Dr. Maria Garcia', specialty: 'Neurologist', department: 'Neurology', status: 'On Duty', rating: 4.8, patients: 98 },
  { id: 3, name: 'Dr. Ahmed Khan', specialty: 'Orthopedic', department: 'Orthopedics', status: 'On Leave', rating: 4.6, patients: 76 },
  { id: 4, name: 'Dr. Lucy Smith', specialty: 'Pediatrician', department: 'Pediatrics', status: 'On Duty', rating: 4.9, patients: 210 },
  { id: 5, name: 'Dr. Robert Lee', specialty: 'Radiologist', department: 'Radiology', status: 'Offline', rating: 4.5, patients: 54 },
  { id: 6, name: 'Dr. Nina Patel', specialty: 'Oncologist', department: 'Oncology', status: 'On Duty', rating: 4.7, patients: 88 },
  { id: 7, name: 'Dr. Tom Becker', specialty: 'Cardiologist', department: 'Cardiology', status: 'On Duty', rating: 4.4, patients: 67 },
  { id: 8, name: 'Dr. Sara Wong', specialty: 'Neurologist', department: 'Neurology', status: 'On Leave', rating: 4.8, patients: 112 },
  { id: 9, name: 'Dr. Paul Adams', specialty: 'Pediatrician', department: 'Pediatrics', status: 'Offline', rating: 4.6, patients: 143 },
])

const form = ref(blankForm())

function blankForm() {
  return { name: '', specialty: '', department: departments[0], status: 'On Duty', rating: 4.5, patients: 0 }
}

function openForm(d) {
  editing.value = d ? d.id : null
  form.value = d ? { ...d } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Doctor name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function saveDoctor() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = doctors.value.findIndex((x) => x.id === editing.value)
      if (i > -1) doctors.value[i] = { ...doctors.value[i], ...form.value }
      toast.success('Doctor updated successfully')
    } else {
      const id = Math.max(0, ...doctors.value.map((x) => x.id)) + 1
      doctors.value.unshift({ ...form.value, id })
      toast.success('Doctor added successfully')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

function openView(d) {
  viewing.value = d
  showView.value = true
}

function openSchedule(d) {
  toast.info(`Schedule for ${d.name} is opening…`)
}

function openDelete(d) {
  deleteTarget.value = d
  showDelete.value = true
}

function confirmDelete() {
  doctors.value = doctors.value.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Doctor ${deleteTarget.value.name} removed`)
  showDelete.value = false
  deleteTarget.value = null
}

const handleExport = () => {
  toast.info('Doctor roster export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  filterDept.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value || filterDept.value))

const filtered = computed(() =>
  doctors.value.filter((d) => {
    const q = search.value.toLowerCase()
    const matchSearch = !q || d.name.toLowerCase().includes(q) || d.specialty.toLowerCase().includes(q)
    const matchStatus = !filterStatus.value || d.status === filterStatus.value
    const matchDept = !filterDept.value || d.department === filterDept.value
    return matchSearch && matchStatus && matchDept
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedDoctors = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const onDutyCount = computed(() => doctors.value.filter((d) => d.status === 'On Duty').length)
const onLeaveCount = computed(() => doctors.value.filter((d) => d.status === 'On Leave').length)
const avgRating = computed(() =>
  doctors.value.length ? doctors.value.reduce((sum, d) => sum + d.rating, 0) / doctors.value.length : 0
)

const metricCards = computed(() => [
  { id: 'total-doctors', label: 'Total Doctors', value: doctors.value.length, icon: 'bi bi-person-badge', color: 'var(--primary)' },
  { id: 'on-duty', label: 'On Duty', value: onDutyCount.value, icon: 'bi bi-patch-check', color: 'var(--success)' },
  { id: 'on-leave', label: 'On Leave', value: onLeaveCount.value, icon: 'bi bi-pause-circle', color: 'var(--warning)' },
  { id: 'avg-rating', label: 'Avg. Rating', value: avgRating.value.toFixed(1), icon: 'bi bi-star', color: 'var(--purple)' },
])

const initials = (name) => name.replace('Dr. ', '').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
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
</style>

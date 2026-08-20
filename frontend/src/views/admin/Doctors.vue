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
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="onFilterChange">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <select class="form-select" v-model="filterDept" aria-label="Filter by department" @change="onFilterChange">
        <option value="">All Departments</option>
        <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="doctors" />
    </div>

    <!-- Table -->
    <div v-if="view === 'table'" class="card view-fade">
      <LoadingState v-if="doctorStore.loading" text="Loading doctors…" :rows="4" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Doctor</th>
              <th>ID</th>
              <th>Specialty</th>
              <th>Department</th>
              <th>Status</th>
              <th class="text-right">Fee</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="d in doctorStore.list" :key="d.id">
              <td data-label="Doctor">
                <div class="cell-user">
                  <div class="avatar">{{ getInitials(d.name) }}</div>
                  <div>
                    <div class="name">{{ d.name }}</div>
                    <div class="meta">#{{ d.id }}</div>
                  </div>
                </div>
              </td>
              <td data-label="ID"><span class="muted">#{{ d.id }}</span></td>
              <td data-label="Specialty">{{ d.specialization || '—' }}</td>
              <td data-label="Department">{{ d.department?.name || '—' }}</td>
              <td data-label="Status"><StatusBadge :status="statusLabel(d.status)" /></td>
              <td data-label="Fee" class="text-right"><span class="strong">{{ formatCurrency(d.consultation_fee) }}</span></td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View profile" @click="openView(d)" />
                  <IconButton icon="bi bi-pencil" label="Edit doctor" @click="openForm(d)" />
                  <IconButton icon="bi bi-trash" label="Delete doctor" tone="danger" @click="openDelete(d)" />
                </div>
              </td>
            </tr>
            <tr v-if="doctorStore.list.length === 0">
              <td colspan="7">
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
        v-for="d in doctorStore.list"
        :key="d.id"
        :avatar="getInitials(d.name)"
        :title="d.name"
        :subtitle="d.specialization || '—'"
        :id-tag="`Doctor #${d.id}`"
        :status="statusLabel(d.status)"
      >
        <div class="entity-meta"><i class="bi bi-hospital" aria-hidden="true"></i><span>{{ d.department?.name || '—' }}</span></div>
        <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>Fee</span><strong>{{ formatCurrency(d.consultation_fee) }}</strong></div>
        <div class="entity-meta"><i class="bi bi-telephone" aria-hidden="true"></i><span>{{ d.phone || '—' }}</span></div>
        <template #actions>
          <div class="row-actions">
            <IconButton icon="bi bi-eye" label="View profile" @click="openView(d)" />
            <IconButton icon="bi bi-pencil" label="Edit doctor" @click="openForm(d)" />
            <IconButton icon="bi bi-trash" label="Delete doctor" tone="danger" @click="openDelete(d)" />
          </div>
        </template>
      </DataCard>
    </div>

    <div v-if="view === 'card' && doctorStore.list.length === 0" class="card card-pad">
      <EmptyState icon="bi bi-person-badge" title="No doctors found" message="Try adjusting your search or filters.">
        <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
      </EmptyState>
    </div>

    <!-- Pagination -->
    <div v-if="doctorStore.pagination.last_page > 1" class="card-pad flex items-center table-footer">
      <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ doctorStore.pagination.total }} doctors</span>
      <AppPagination :current-page="doctorStore.pagination.current_page" :total-pages="doctorStore.pagination.last_page" @change="goPage" />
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
            <label class="form-label" for="dr-email">Email</label>
            <input id="dr-email" class="form-control" type="email" v-model="form.email" placeholder="doctor@hospital.com" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-phone">Phone</label>
            <input id="dr-phone" class="form-control" v-model="form.phone" placeholder="+1 555 0000" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group" v-if="!editing">
            <label class="form-label" for="dr-password">Password</label>
            <input id="dr-password" class="form-control" type="password" v-model="form.password" placeholder="Leave blank to use default" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-specialty">Specialty</label>
            <input id="dr-specialty" class="form-control" v-model="form.specialization" placeholder="e.g. Cardiologist" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-dept">Department</label>
            <select id="dr-dept" class="form-control form-select" v-model="form.department_id">
              <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-3">
          <div class="form-group">
            <label class="form-label" for="dr-license">License number</label>
            <input id="dr-license" class="form-control" v-model="form.license_number" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-experience">Experience (years)</label>
            <input id="dr-experience" class="form-control" type="number" min="0" v-model.number="form.experience_years" />
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-fee">Consultation fee ($)</label>
            <input id="dr-fee" class="form-control" type="number" min="0" step="0.01" v-model.number="form.consultation_fee" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="dr-status">Status</label>
            <select id="dr-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="dr-bio">Bio</label>
            <textarea id="dr-bio" class="form-control" rows="2" v-model="form.bio"></textarea>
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
          <div class="avatar lg ring">{{ getInitials(viewing.name) }}</div>
          <div class="profile-id">
            <div class="profile-name">{{ viewing.name }}</div>
            <div class="profile-meta">{{ viewing.specialization || '—' }} &middot; {{ viewing.department?.name || '—' }}</div>
            <div class="profile-meta"><i class="bi bi-telephone" aria-hidden="true"></i> {{ viewing.phone || '—' }}</div>
          </div>
          <StatusBadge :status="statusLabel(viewing.status)" />
        </div>
        <div class="divider"></div>
        <div class="profile-grid">
          <div class="profile-field">
            <span class="profile-label">License number</span>
            <span class="profile-value">{{ viewing.license_number || '—' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Experience</span>
            <span class="profile-value">{{ viewing.experience_years || 0 }} years</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Consultation fee</span>
            <span class="profile-value">{{ formatCurrency(viewing.consultation_fee) }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Email</span>
            <span class="profile-value">{{ viewing.email || '—' }}</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="profile-section">
          <h4>Bio</h4>
          <p class="muted">{{ viewing.bio || 'No bio provided.' }}</p>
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
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useDoctorStore } from '../../stores/doctorStore'
import { departmentService } from '../../services/departmentService'
import { getInitials, formatCurrency } from '../../utils/formatters'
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
const doctorStore = useDoctorStore()

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const statusOptions = ['available', 'on-duty', 'on-leave', 'offline']

const search = ref('')
const filterStatus = ref('')
const filterDept = ref('')
const currentPage = ref(1)
const view = ref('table')
const departments = ref([])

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
    name: '', email: '', password: '', phone: '', specialization: '', department_id: departments.value[0]?.id || '',
    license_number: '', experience_years: null, consultation_fee: null, bio: '', status: 'available',
  }
}

function openForm(d) {
  editing.value = d ? d.id : null
  form.value = d
    ? {
        name: d.name, email: d.email || '', password: '', phone: d.phone || '', specialization: d.specialization || '',
        department_id: d.department?.id || departments.value[0]?.id || '', license_number: d.license_number || '',
        experience_years: d.experience_years, consultation_fee: d.consultation_fee, bio: d.bio || '', status: d.status || 'available',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Doctor name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveDoctor() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      email: form.value.email,
      phone: form.value.phone,
      specialization: form.value.specialization,
      department_id: form.value.department_id,
      license_number: form.value.license_number,
      experience_years: form.value.experience_years,
      consultation_fee: form.value.consultation_fee,
      bio: form.value.bio,
      status: form.value.status,
    }
    if (!editing.value) payload.password = form.value.password
    if (editing.value) {
      await doctorStore.editDoctor(editing.value, payload)
      toast.success('Doctor updated successfully')
    } else {
      await doctorStore.addDoctor(payload)
      toast.success('Doctor added successfully')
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

function openView(d) {
  viewing.value = d
  showView.value = true
}

function openDelete(d) {
  deleteTarget.value = d
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await doctorStore.removeDoctor(deleteTarget.value.id)
    toast.success(`Doctor ${deleteTarget.value.name} removed`)
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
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

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await doctorStore.fetchDoctors({
      search: search.value,
      status: filterStatus.value,
      department_id: filterDept.value,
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

const loadDepartments = async () => {
  try {
    const res = await departmentService.getDepartments({ per_page: 100 })
    departments.value = res?.data?.data ?? res?.data ?? []
  } catch (error) {
    toast.error(error.message)
  }
}

onMounted(async () => {
  await loadDepartments()
  load()
})

const start = computed(() => (doctorStore.pagination.total === 0 ? 0 : (doctorStore.pagination.current_page - 1) * doctorStore.pagination.per_page + 1))
const end = computed(() => Math.min(doctorStore.pagination.current_page * doctorStore.pagination.per_page, doctorStore.pagination.total))

const onDutyCount = computed(() => doctorStore.list.filter((d) => ['available', 'on-duty'].includes(String(d.status || '').toLowerCase())).length)
const onLeaveCount = computed(() => doctorStore.list.filter((d) => String(d.status || '').toLowerCase() === 'on-leave').length)

const metricCards = computed(() => [
  { id: 'total-doctors', label: 'Total Doctors', value: doctorStore.pagination.total, icon: 'bi bi-person-badge', color: 'var(--primary)' },
  { id: 'on-duty', label: 'On Duty', value: onDutyCount.value, icon: 'bi bi-patch-check', color: 'var(--success)' },
  { id: 'on-leave', label: 'On Leave', value: onLeaveCount.value, icon: 'bi bi-pause-circle', color: 'var(--warning)' },
  { id: 'departments', label: 'Departments', value: departments.value.length, icon: 'bi bi-building', color: 'var(--purple)' },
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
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

    <DraggableStatGrid v-if="!loading && !error" :cards="metricCards" storage-key="admin-doctors-card-order" />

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

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchDoctors" />

    <template v-else-if="view === 'table'">
      <div v-if="pagedDoctors.length" class="card view-fade">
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
              <tr v-for="d in pagedDoctors" :key="d.id ?? d.name">
                <td data-label="Doctor">
                  <div class="cell-user">
                    <div class="avatar">{{ initials(d.name) }}</div>
                    <div>
                      <div class="name">{{ d.name || '–' }}</div>
                      <div class="meta">#{{ d.id ?? '–' }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="ID"><span class="muted">#{{ d.id ?? '–' }}</span></td>
                <td data-label="Specialty">{{ d.specialty || '–' }}</td>
                <td data-label="Department">{{ d.department || '–' }}</td>
                <td data-label="Status"><StatusBadge :status="d.status" /></td>
                <td data-label="Rating" class="text-right"><span class="strong"><i class="bi bi-star-fill" style="color: var(--warning)" aria-hidden="true"></i> {{ d.rating ?? '–' }}</span></td>
                <td data-label="Patients" class="text-right"><span class="muted">{{ d.patients ?? d.patient_count ?? '–' }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View profile" @click="openView(d)" />
                    <IconButton icon="bi bi-calendar" label="View schedule" @click="openSchedule(d)" />
                    <IconButton icon="bi bi-pencil" label="Edit doctor" @click="openForm(d)" />
                    <IconButton icon="bi bi-trash" label="Delete doctor" tone="danger" @click="openDelete(d)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div v-else class="card card-pad">
        <EmptyState icon="bi bi-person-badge" title="No doctors found" message="No doctors match the current filters.">
          <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>
    </template>

    <template v-else>
      <div v-if="pagedDoctors.length" class="list-grid view-fade">
        <DataCard
          v-for="d in pagedDoctors"
          :key="d.id ?? d.name"
          :avatar="initials(d.name)"
          :title="d.name || '–'"
          :subtitle="d.specialty || '–'"
          :id-tag="`Doctor #${d.id ?? '–'}`"
          :status="d.status"
        >
          <div class="entity-meta"><i class="bi bi-hospital" aria-hidden="true"></i><span>{{ d.department || '–' }}</span></div>
          <div class="entity-meta"><i class="bi bi-star-fill" style="color: var(--warning)" aria-hidden="true"></i><span>Rating</span><strong>{{ d.rating ?? '–' }}</strong></div>
          <div class="entity-meta"><i class="bi bi-people" aria-hidden="true"></i><span>Patients</span><strong>{{ d.patients ?? d.patient_count ?? '–' }}</strong></div>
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
      <div v-else class="card card-pad">
        <EmptyState icon="bi bi-person-badge" title="No doctors found" message="No doctors match the current filters.">
          <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>
    </template>

    <div v-if="!loading && !error && totalPages > 1" class="card-pad flex items-center table-footer">
      <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} doctors</span>
      <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Doctor' : 'Add Doctor'">
      <div v-if="errors.form" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        {{ errors.form }}
      </div>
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

    <AppModal v-model="showView" :title="viewing ? viewing.name : 'Doctor'">
      <div v-if="viewing" class="profile-view">
        <div class="profile-hero">
          <div class="avatar lg ring">{{ initials(viewing.name) }}</div>
          <div class="profile-id">
            <div class="profile-name">{{ viewing.name || '–' }}</div>
            <div class="profile-meta">{{ viewing.specialty || '–' }} &middot; {{ viewing.department || '–' }}</div>
            <div class="profile-meta"><i class="bi bi-people" aria-hidden="true"></i> {{ viewing.patients ?? viewing.patient_count ?? '–' }} patients</div>
          </div>
          <StatusBadge :status="viewing.status" />
        </div>
        <div class="divider"></div>
        <div class="profile-grid">
          <div class="profile-field">
            <span class="profile-label">Rating</span>
            <span class="profile-value"><i class="bi bi-star-fill" style="color: var(--warning)" aria-hidden="true"></i> {{ viewing.rating ?? '–' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Department</span>
            <span class="profile-value">{{ viewing.department || '–' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Specialty</span>
            <span class="profile-value">{{ viewing.specialty || '–' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Patients</span>
            <span class="profile-value">{{ viewing.patients ?? viewing.patient_count ?? '–' }}</span>
          </div>
        </div>
      </div>
    </AppModal>

    <AppModal v-model="showSchedule" :title="`Schedule — ${scheduleDoctor?.name || 'Doctor'}`">
      <div v-if="scheduleList.length" class="schedule-list">
        <div v-for="s in scheduleList" :key="s.id ?? s.day ?? s.date" class="schedule-item">
          <span class="strong">{{ s.day ?? s.date ?? '—' }}</span>
          <span class="muted">{{ s.start_time ?? s.start ?? '' }}{{ (s.start_time ?? s.start) ? ' – ' : '' }}{{ s.end_time ?? s.end ?? '' }}</span>
        </div>
      </div>
      <EmptyState v-else icon="bi bi-calendar-x" title="No schedule found" message="No schedule entries were returned for this doctor." />
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete doctor?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this doctor'} from the roster. This action cannot be undone.`"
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
import { getInitials, toNumber } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import {
  getDoctors,
  getDoctor,
  getDoctorSchedule,
  createDoctor,
  updateDoctor,
  deleteDoctor,
} from '../../services/doctorService'

const toast = useToast()

const search = ref('')
const filterStatus = ref('')
const filterDept = ref('')
const currentPage = ref(1)
const perPage = 8
const view = ref('table')

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const error = ref('')
const showForm = ref(false)
const showView = ref(false)
const showSchedule = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const scheduleDoctor = ref(null)
const scheduleList = ref([])
const deleteTarget = ref(null)
const errors = ref({})

const doctors = ref([])

const statusOptions = computed(() => [...new Set(doctors.value.map((d) => d.status).filter(Boolean))])
const departments = computed(() => [...new Set(doctors.value.map((d) => d.department).filter(Boolean))])

const form = ref(blankForm())

function blankForm() {
  return { name: '', specialty: '', department: departments.value[0] || '', status: statusOptions.value[0] || '', rating: 4.5, patients: 0 }
}

const statusKey = (s) => String(s || '').trim().toLowerCase()

async function fetchDoctors() {
  loading.value = true
  error.value = ''
  try {
    const res = await getDoctors()
    const list = res?.data ?? res?.items ?? res ?? []
    doctors.value = Array.isArray(list) ? list : []
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function openForm(d) {
  editing.value = d ? d.id ?? null : null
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

function payload() {
  const f = form.value
  return {
    name: f.name,
    specialty: f.specialty,
    department: f.department,
    status: f.status,
    rating: f.rating,
    patients: f.patients,
  }
}

async function saveDoctor() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) {
      await updateDoctor(editing.value, payload())
      toast.success('Doctor updated successfully')
    } else {
      await createDoctor(payload())
      toast.success('Doctor added successfully')
    }
    showForm.value = false
    currentPage.value = 1
    await fetchDoctors()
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

function openView(d) {
  viewing.value = d
  showView.value = true
  getDoctor(d.id)
    .then((res) => {
      const data = res?.data ?? res ?? {}
      if (data && typeof data === 'object') viewing.value = Object.assign({}, d, data)
    })
    .catch(() => {
      viewing.value = d
    })
}

async function openSchedule(d) {
  scheduleDoctor.value = d
  scheduleList.value = []
  showSchedule.value = true
  try {
    const res = await getDoctorSchedule(d.id)
    const list = res?.data ?? res?.items ?? res ?? []
    scheduleList.value = Array.isArray(list) ? list : []
  } catch (e) {
    scheduleList.value = []
  }
}

function openDelete(d) {
  deleteTarget.value = d
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deleteDoctor(deleteTarget.value.id ?? deleteTarget.value.name)
    toast.success(`Doctor ${deleteTarget.value.name} removed`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchDoctors()
  } catch (e) {
    toast.error(e.message)
  } finally {
    deleting.value = false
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

const filtered = computed(() =>
  doctors.value.filter((d) => {
    const q = search.value.toLowerCase()
    const name = String(d.name || '')
    const specialty = String(d.specialty || '')
    const matchSearch = !q || name.toLowerCase().includes(q) || specialty.toLowerCase().includes(q)
    const matchStatus = !filterStatus.value || statusKey(d.status) === statusKey(filterStatus.value)
    const matchDept = !filterDept.value || d.department === filterDept.value
    return matchSearch && matchStatus && matchDept
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedDoctors = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const onDutyCount = computed(() => doctors.value.filter((d) => statusKey(d.status) === 'on duty').length)
const onLeaveCount = computed(() => doctors.value.filter((d) => statusKey(d.status) === 'on leave').length)
const avgRating = computed(() => {
  const ratings = doctors.value.map((d) => toNumber(d.rating)).filter((r) => r > 0)
  return ratings.length ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : '–'
})

const metricCards = computed(() => [
  { id: 'total-doctors', label: 'Total Doctors', value: doctors.value.length, icon: 'bi bi-person-badge', color: 'var(--primary)' },
  { id: 'on-duty', label: 'On Duty', value: onDutyCount.value, icon: 'bi bi-patch-check', color: 'var(--success)' },
  { id: 'on-leave', label: 'On Leave', value: onLeaveCount.value, icon: 'bi bi-pause-circle', color: 'var(--warning)' },
  { id: 'avg-rating', label: 'Avg. Rating', value: avgRating.value, icon: 'bi bi-star', color: 'var(--teal)' },
])

const initials = (name) => getInitials(String(name || '').replace(/^Dr\.\s*/i, ''))

watch([search, filterStatus, filterDept], () => {
  currentPage.value = 1
})

onMounted(fetchDoctors)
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

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.schedule-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.6rem 0.75rem;
  background: var(--surface-2);
  border-radius: var(--radius-sm);
  font-size: 13.5px;
}
</style>
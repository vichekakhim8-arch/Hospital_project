<template>
  <div class="page">
    <PageHeader title="Appointments" subtitle="Scheduled consultations and visits.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-calendar-plus" aria-hidden="true"></i>
          New Appointment
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid v-if="!loading && !error" :cards="metricCards" storage-key="admin-appointments-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by patient or doctor…" label="Search appointments" />
      <select class="form-select" v-model="filter" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="appointments" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchAppts" />

      <template v-else-if="view === 'table'">
        <div v-if="pagedAppts.length" class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Date &amp; Time</th>
                <th>Dept</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="a in pagedAppts" :key="a.id ?? a.patient">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ ini(nameOf(a.patient)) }}</div>
                    <div class="name">{{ nameOf(a.patient) || '–' }}</div>
                  </div>
                </td>
                <td data-label="Doctor">{{ nameOf(a.doctor) || '–' }}</td>
                <td data-label="Date &amp; Time"><span class="muted">{{ apptWhen(a) }}</span></td>
                <td data-label="Dept">{{ a.department ?? a.dept ?? '–' }}</td>
                <td data-label="Status"><StatusBadge :status="a.status" /></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View appointment" @click="openView(a)" />
                    <IconButton icon="bi bi-pencil" label="Edit appointment" @click="openForm(a)" />
                    <IconButton icon="bi bi-trash" label="Delete appointment" tone="danger" @click="openDelete(a)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="card-pad">
          <EmptyState icon="bi bi-calendar-x" title="No appointments found" message="No appointments match the current filters.">
            <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>
      </template>

      <template v-else>
        <div v-if="pagedAppts.length" class="card-pad">
          <div class="list-grid">
            <DataCard
              v-for="a in pagedAppts"
              :key="a.id ?? a.patient"
              :avatar="ini(nameOf(a.patient))"
              :title="nameOf(a.patient) || '–'"
              :subtitle="nameOf(a.doctor) || '–'"
              :id-tag="`Appointment #${a.id ?? '–'}`"
              :status="a.status"
            >
              <div class="entity-meta"><i class="bi bi-calendar-event" aria-hidden="true"></i><span>{{ apptWhen(a) }}</span></div>
              <div class="entity-meta"><i class="bi bi-hospital" aria-hidden="true"></i><span>{{ a.department ?? a.dept ?? '–' }}</span></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-eye" label="View appointment" @click="openView(a)" />
                  <IconButton icon="bi bi-pencil" label="Edit appointment" @click="openForm(a)" />
                  <IconButton icon="bi bi-trash" label="Delete appointment" tone="danger" @click="openDelete(a)" />
                </div>
              </template>
            </DataCard>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-calendar-x" title="No appointments found" message="No appointments match the current filters.">
          <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </template>

      <div v-if="!loading && !error && totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} appointments</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Appointment' : 'New Appointment'">
      <div v-if="errors.form" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        {{ errors.form }}
      </div>
      <form @submit.prevent="saveAppt" novalidate>
        <div class="form-group">
          <label class="form-label" for="ap-patient">Patient</label>
          <input id="ap-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah Johnson" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="ap-doctor">Doctor</label>
            <input id="ap-doctor" class="form-control" v-model="form.doctor" placeholder="e.g. Dr. John Doe" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ap-dept">Department</label>
            <select id="ap-dept" class="form-control form-select" v-model="form.dept">
              <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="ap-date">Date</label>
            <input id="ap-date" class="form-control" type="date" v-model="form.date" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ap-time">Time</label>
            <input id="ap-time" class="form-control" type="time" v-model="form.time" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="ap-status">Status</label>
          <select id="ap-status" class="form-control form-select" v-model="form.status">
            <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
          </select>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveAppt" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Appointment' }}
        </button>
      </template>
    </AppModal>

    <AppModal v-model="showView" :title="`Appointment #${viewing?.id || ''}`">
      <div v-if="viewing" class="view-grid">
        <div class="view-field">
          <span class="view-label">Patient</span>
          <span class="view-value">{{ nameOf(viewing.patient) || '–' }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Doctor</span>
          <span class="view-value">{{ nameOf(viewing.doctor) || '–' }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Date &amp; Time</span>
          <span class="view-value">{{ apptWhen(viewing) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Department</span>
          <span class="view-value">{{ viewing.department ?? viewing.dept ?? '–' }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Status</span>
          <span class="view-value"><StatusBadge :status="viewing.status" /></span>
        </div>
      </div>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete appointment?"
      :message="`This will permanently cancel and remove the appointment for ${nameOf(deleteTarget?.patient) || 'this patient'}. This action cannot be undone.`"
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
import { toDateKey, getInitials, formatDateTime } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import { APPOINTMENT_STATUSES } from '../../utils/constants.js'
import {
  getAppointments,
  createAppointment,
  updateAppointment,
  deleteAppointment,
} from '../../services/appointmentService'

const toast = useToast()

const statusOptions = APPOINTMENT_STATUSES
const departments = computed(() => [...new Set(appts.value.map((a) => a.department ?? a.dept).filter(Boolean))])

const search = ref('')
const filter = ref('')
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

const appts = ref([])

const form = ref(blankForm())

function blankForm() {
  return { patient: '', doctor: '', date: '', time: '', dept: departments.value[0] || '', status: 'pending' }
}

const statusKey = (s) => String(s || '').trim().toLowerCase()

const nameOf = (v) => {
  if (v && typeof v === 'object') return v.name ?? v.full_name ?? ''
  return v ?? ''
}

const apptWhen = (a) => {
  if (a.scheduled_at ?? a.scheduledAt) return formatDateTime(a.scheduled_at ?? a.scheduledAt)
  const date = a.date || a.appointment_date || '–'
  const time = a.time || a.appointment_time || ''
  return time ? `${date} · ${time}` : date
}

async function fetchAppts() {
  loading.value = true
  error.value = ''
  try {
    const res = await getAppointments()
    const list = res?.data ?? res?.items ?? res ?? []
    appts.value = Array.isArray(list) ? list : []
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function openForm(a) {
  editing.value = a ? a.id ?? null : null
  form.value = a ? { ...a } : blankForm()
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
    doctor: f.doctor,
    department: f.dept,
    date: f.date,
    time: f.time,
    status: f.status,
  }
}

async function saveAppt() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) {
      await updateAppointment(editing.value, payload())
      toast.success('Appointment updated successfully')
    } else {
      await createAppointment(payload())
      toast.success('Appointment booked successfully')
    }
    showForm.value = false
    currentPage.value = 1
    await fetchAppts()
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

function openView(a) {
  viewing.value = a
  showView.value = true
}

function openDelete(a) {
  deleteTarget.value = a
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deleteAppointment(deleteTarget.value.id)
    toast.success(`Appointment for ${nameOf(deleteTarget.value.patient)} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchAppts()
  } catch (e) {
    toast.error(e.message)
  } finally {
    deleting.value = false
  }
}

const handleExport = () => {
  toast.info('Appointment export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filter.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filter.value || dateFilter.value))

const filtered = computed(() =>
  appts.value.filter((a) => {
    const q = search.value.toLowerCase()
    const patient = nameOf(a.patient).toLowerCase()
    const doctor = nameOf(a.doctor).toLowerCase()
    const matchSearch = !q || patient.includes(q) || doctor.includes(q)
    const matchStatus = !filter.value || statusKey(a.status) === statusKey(filter.value)
    const matchDate = !dateFilter.value || toDateKey(a.scheduled_at ?? a.date ?? a.appointment_date) === dateFilter.value
    return matchSearch && matchStatus && matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedAppts = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const countBy = (s) => appts.value.filter((a) => statusKey(a.status) === s).length

const metricCards = computed(() => [
  { id: 'total', label: 'Total', value: appts.value.length, icon: 'bi bi-calendar-check', color: 'var(--primary)' },
  { id: 'completed', label: 'Completed', value: countBy('completed'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'pending', label: 'Pending', value: countBy('pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'cancelled', label: 'Cancelled', value: countBy('cancelled'), icon: 'bi bi-x-circle', color: 'var(--danger)' },
])

const ini = (n) => getInitials(n)

watch([search, filter, dateFilter], () => {
  currentPage.value = 1
})

onMounted(fetchAppts)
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
</style>
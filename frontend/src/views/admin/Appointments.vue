<template>
  <div class="page">
    <PageHeader title="Appointments" subtitle="Schedule, track and manage all patient appointments.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-calendar-plus" aria-hidden="true"></i>
          Book Appointment
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-appointments-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by patient, doctor or reason…" label="Search appointments" />
      <input class="form-control form-date" type="date" v-model="filterDate" aria-label="Filter by date" @change="onFilterChange" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="onFilterChange">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="appointments" />
    </div>

    <!-- Table -->
    <div v-if="view === 'table'" class="card view-fade">
      <LoadingState v-if="appointmentStore.loading" text="Loading appointments…" :rows="4" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Appointment</th>
              <th>Patient</th>
              <th>Doctor</th>
              <th>Date &amp; Time</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in appointmentStore.list" :key="a.id">
              <td data-label="Appointment">
                <div class="cell-user">
                  <div class="avatar">{{ getInitials(a.patient?.name || a.patient_number) }}</div>
                  <div>
                    <div class="name">{{ a.appointment_number || `#${a.id}` }}</div>
                    <div class="meta">#{{ a.id }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Patient">
                <span class="strong">{{ a.patient?.name || '—' }}</span>
              </td>
              <td data-label="Doctor">
                <span>{{ a.doctor?.name || '—' }}</span>
                <div class="meta">{{ a.department?.name || '—' }}</div>
              </td>
              <td data-label="Date & Time">
                <span>{{ formatDate(a.appointment_date) }}</span>
                <div class="meta">{{ a.appointment_time || '—' }}</div>
              </td>
              <td data-label="Status"><StatusBadge :status="statusLabel(a.status)" /></td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View appointment" @click="openView(a)" />
                  <IconButton icon="bi bi-pencil" label="Edit appointment" @click="openForm(a)" />
                  <IconButton v-if="canCancel(a)" icon="bi bi-x-circle" label="Cancel appointment" @click="openCancel(a)" />
                  <IconButton icon="bi bi-trash" label="Delete appointment" tone="danger" @click="openDelete(a)" />
                </div>
              </td>
            </tr>
            <tr v-if="appointmentStore.list.length === 0">
              <td colspan="6">
                <EmptyState icon="bi bi-calendar-x" title="No appointments found" message="Try adjusting your search or filters.">
                  <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                </EmptyState>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Card view -->
    <div v-else class="list-grid view-fade">
      <DataCard
        v-for="a in appointmentStore.list"
        :key="a.id"
        :avatar="getInitials(a.patient?.name || a.patient_number)"
        :title="a.patient?.name || '—'"
        :subtitle="a.doctor?.name || '—'"
        :id-tag="a.appointment_number || `#${a.id}`"
        :status="statusLabel(a.status)"
      >
        <div class="entity-meta"><i class="bi bi-calendar-event" aria-hidden="true"></i><span>{{ formatDate(a.appointment_date) }} &middot; {{ a.appointment_time || '—' }}</span></div>
        <div class="entity-meta"><i class="bi bi-hospital" aria-hidden="true"></i><span>{{ a.department?.name || '—' }}</span></div>
        <div v-if="a.reason" class="entity-meta"><i class="bi bi-chat-left-text" aria-hidden="true"></i><span>{{ a.reason }}</span></div>
        <template #actions>
          <div class="row-actions">
            <IconButton icon="bi bi-eye" label="View appointment" @click="openView(a)" />
            <IconButton icon="bi bi-pencil" label="Edit appointment" @click="openForm(a)" />
            <IconButton v-if="canCancel(a)" icon="bi bi-x-circle" label="Cancel appointment" @click="openCancel(a)" />
            <IconButton icon="bi bi-trash" label="Delete appointment" tone="danger" @click="openDelete(a)" />
          </div>
        </template>
      </DataCard>
      <EmptyState v-if="appointmentStore.list.length === 0" icon="bi bi-calendar-x" title="No appointments found" message="Try adjusting your search or filters.">
        <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
      </EmptyState>
    </div>

    <!-- Pagination -->
    <div v-if="appointmentStore.pagination.last_page > 1" class="card card-pad flex items-center table-footer">
      <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ appointmentStore.pagination.total }} appointments</span>
      <AppPagination :current-page="appointmentStore.pagination.current_page" :total-pages="appointmentStore.pagination.last_page" @change="goPage" />
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Appointment' : 'Book Appointment'">
      <form @submit.prevent="saveAppointment" novalidate>
        <div class="form-group">
          <label class="form-label" for="ap-patient">Patient</label>
          <select id="ap-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
            <option value="">Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }} <template v-if="p.patient_number">(#{{ p.patient_number }})</template></option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="ap-department">Department</label>
            <select id="ap-department" class="form-control form-select" v-model="form.department_id" @change="onDepartmentChange">
              <option value="">All departments</option>
              <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="ap-doctor">Doctor</label>
            <select id="ap-doctor" class="form-control form-select" :class="{ 'is-invalid': errors.doctor_id }" v-model="form.doctor_id">
              <option value="">Select a doctor…</option>
              <option v-for="doc in availableDoctors" :key="doc.id" :value="doc.id">{{ doc.name }}</option>
            </select>
            <div v-if="errors.doctor_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.doctor_id }}</div>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="ap-date">Appointment date</label>
            <input id="ap-date" class="form-control" type="date" :class="{ 'is-invalid': errors.appointment_date }" v-model="form.appointment_date" />
            <div v-if="errors.appointment_date" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.appointment_date }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="ap-time">Appointment time</label>
            <input id="ap-time" class="form-control" type="time" :class="{ 'is-invalid': errors.appointment_time }" v-model="form.appointment_time" />
            <div v-if="errors.appointment_time" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.appointment_time }}</div>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="ap-reason">Reason for visit</label>
          <textarea id="ap-reason" class="form-control" rows="2" v-model="form.reason" placeholder="e.g. Routine check-up, follow-up…"></textarea>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveAppointment" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Book Appointment' }}
        </button>
      </template>
    </AppModal>

    <!-- View modal -->
    <AppModal v-model="showView" :title="viewing ? viewing.appointment_number || `Appointment #${viewing.id}` : 'Appointment'">
      <div v-if="viewing" class="profile-view">
        <div class="profile-hero">
          <div class="avatar lg ring">{{ getInitials(viewing.patient?.name || '—') }}</div>
          <div class="profile-id">
            <div class="profile-name">{{ viewing.patient?.name || '—' }}</div>
            <div class="profile-meta"><i class="bi bi-person-badge" aria-hidden="true"></i> {{ viewing.doctor?.name || '—' }} &middot; {{ viewing.department?.name || '—' }}</div>
            <div class="profile-meta"><i class="bi bi-calendar-event" aria-hidden="true"></i> {{ formatDate(viewing.appointment_date) }} at {{ viewing.appointment_time || '—' }}</div>
          </div>
          <StatusBadge :status="statusLabel(viewing.status)" />
        </div>
        <div class="divider"></div>
        <div class="profile-section">
          <h4>Reason for visit</h4>
          <p class="muted">{{ viewing.reason || 'No reason provided.' }}</p>
        </div>
        <div class="profile-section">
          <h4>Booked</h4>
          <p class="muted">{{ formatDateTime(viewing.created_at) }}</p>
        </div>
      </div>
    </AppModal>

    <!-- Cancel modal -->
    <AppModal v-model="showCancel" title="Cancel appointment">
      <div class="form-group">
        <label class="form-label" for="cancel-reason">Reason for cancellation</label>
        <textarea id="cancel-reason" class="form-control" rows="3" v-model="cancelReason" placeholder="Optional reason…"></textarea>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showCancel = false" :disabled="saving">Keep</button>
        <button type="button" class="btn btn-danger" @click="confirmCancel" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-x-circle" aria-hidden="true"></i>
          Cancel Appointment
        </button>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete appointment?"
      :message="`This will permanently delete ${deleteTarget?.appointment_number || `appointment #${deleteTarget?.id}`}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAppointmentStore } from '../../stores/appointmentStore'
import { usePatientStore } from '../../stores/patientStore'
import { useDoctorStore } from '../../stores/doctorStore'
import { departmentService } from '../../services/departmentService'
import { getInitials, formatDate, formatDateTime } from '../../utils/formatters'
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
const appointmentStore = useAppointmentStore()
const patientStore = usePatientStore()
const doctorStore = useDoctorStore()

const statusOptions = ['pending', 'confirmed', 'completed', 'cancelled']

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const search = ref('')
const filterDate = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const view = ref('table')

const departments = ref([])
const patients = ref([])
const doctors = ref([])

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showCancel = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const cancelTarget = ref(null)
const cancelReason = ref('')
const deleteTarget = ref(null)
const errors = ref({})

const PER_PAGE = 20

const form = ref(blankForm())

function blankForm() {
  return { patient_id: '', doctor_id: '', department_id: '', appointment_date: '', appointment_time: '', reason: '' }
}

const availableDoctors = computed(() => {
  if (!form.value.department_id) return doctors.value
  return doctors.value.filter((doc) => doc.department?.id === form.value.department_id || doc.department_id === form.value.department_id)
})

function onDepartmentChange() {
  if (!availableDoctors.value.some((d) => d.id === form.value.doctor_id)) form.value.doctor_id = ''
}

function openForm(a) {
  editing.value = a ? a.id : null
  form.value = a
    ? {
        patient_id: a.patient_id || a.patient?.id || '',
        doctor_id: a.doctor_id || a.doctor?.id || '',
        department_id: a.department_id || a.department?.id || '',
        appointment_date: a.appointment_date ? a.appointment_date.slice(0, 10) : '',
        appointment_time: a.appointment_time || '',
        reason: a.reason || '',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Please select a patient'
  if (!form.value.doctor_id) errs.doctor_id = 'Please select a doctor'
  if (!form.value.appointment_date) errs.appointment_date = 'Pick a date'
  if (!form.value.appointment_time) errs.appointment_time = 'Pick a time'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveAppointment() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      patient_id: form.value.patient_id,
      doctor_id: form.value.doctor_id,
      department_id: form.value.department_id,
      appointment_date: form.value.appointment_date,
      appointment_time: form.value.appointment_time,
      reason: form.value.reason,
    }
    if (editing.value) {
      await appointmentStore.editAppointment(editing.value, payload)
      toast.success('Appointment updated successfully')
    } else {
      await appointmentStore.addAppointment(payload)
      toast.success('Appointment booked successfully')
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

function openView(a) {
  viewing.value = a
  showView.value = true
}

const canCancel = (a) => !['completed', 'cancelled'].includes(String(a.status || '').toLowerCase())

function openCancel(a) {
  cancelTarget.value = a
  cancelReason.value = ''
  showCancel.value = true
}

async function confirmCancel() {
  if (saving.value) return
  saving.value = true
  try {
    await appointmentStore.cancelAppointment(cancelTarget.value.id, { reason: cancelReason.value })
    toast.success('Appointment cancelled')
    showCancel.value = false
    cancelTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openDelete(a) {
  deleteTarget.value = a
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await appointmentStore.removeAppointment(deleteTarget.value.id)
    toast.success('Appointment deleted')
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
}

const handleExport = () => {
  toast.info('Appointment export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterDate.value = ''
  filterStatus.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterDate.value || filterStatus.value))

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await appointmentStore.fetchAppointments({
      search: search.value,
      date: filterDate.value,
      status: filterStatus.value,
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

const loadFormData = async () => {
  try {
    const [deptRes, patientRes] = await Promise.all([
      departmentService.getDepartments({ per_page: 100 }),
      patientStore.fetchPatients({ per_page: 100, page: 1 }),
    ])
    departments.value = deptRes?.data?.data ?? deptRes?.data ?? []
    patients.value = patientStore.list
    await doctorStore.fetchDoctors({ per_page: 100, page: 1 })
    doctors.value = doctorStore.list
  } catch (error) {
    toast.error(error.message)
  }
}

onMounted(async () => {
  load()
  loadFormData()
})

const start = computed(() => (appointmentStore.pagination.total === 0 ? 0 : (appointmentStore.pagination.current_page - 1) * appointmentStore.pagination.per_page + 1))
const end = computed(() => Math.min(appointmentStore.pagination.current_page * appointmentStore.pagination.per_page, appointmentStore.pagination.total))

const total = computed(() => appointmentStore.pagination.total)
const pendingCount = computed(() => appointmentStore.list.filter((a) => String(a.status || '').toLowerCase() === 'pending').length)
const confirmedCount = computed(() => appointmentStore.list.filter((a) => String(a.status || '').toLowerCase() === 'confirmed').length)
const completedCount = computed(() => appointmentStore.list.filter((a) => String(a.status || '').toLowerCase() === 'completed').length)

const metricCards = computed(() => [
  { id: 'total-appointments', label: 'Total Appointments', value: total.value, icon: 'bi bi-calendar-check', color: 'var(--primary)' },
  { id: 'pending-appointments', label: 'Pending', value: pendingCount.value, icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'confirmed-appointments', label: 'Confirmed', value: confirmedCount.value, icon: 'bi bi-check-circle', color: 'var(--success)' },
  { id: 'completed-appointments', label: 'Completed', value: completedCount.value, icon: 'bi bi-check2-circle', color: 'var(--purple)' },
])
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.form-date {
  width: auto;
  min-width: 170px;
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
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
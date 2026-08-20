<template>
  <div class="page">
    <PageHeader title="Appointments" subtitle="Schedule, check-in and manage patient visits.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-calendar-plus" aria-hidden="true"></i> New Appointment</button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="receptionist-appointments-card-order" />

    <div class="tabs">
      <button v-for="t in tabs" :key="t.key" class="tab" :class="{active: tab===t.key}" @click="switchTab(t.key)">
        <i :class="t.icon" aria-hidden="true"></i> {{ t.label }} <span class="tab-count">{{ count(t.key) }}</span>
      </button>
    </div>

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search patient or doctor…" label="Search appointments" />
      <DateFilter v-model="dateFilter" @update:model-value="currentPage = 1" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="receptionist-appointments" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" text="Loading appointments…" />
      <template v-else-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>ID</th><th>Time</th><th>Patient</th><th>Doctor</th><th>Reason</th><th>Status</th><th class="text-right">Action</th></tr></thead>
            <tbody>
              <tr v-for="a in pagedAppts" :key="a.id">
                <td data-label="ID"><span class="strong">{{ a.id }}</span></td>
                <td data-label="Time"><span class="muted">{{ a.appointment_date }} · {{ a.appointment_time }}</span></td>
                <td data-label="Patient">{{ a.patient?.name || '—' }}</td>
                <td data-label="Doctor"><div class="cell-user"><div class="avatar sm"><i class="bi bi-person-badge" aria-hidden="true"></i></div><div class="name">{{ a.doctor?.name || '—' }}</div></div></td>
                <td data-label="Reason"><span class="muted">{{ a.reason || '—' }}</span></td>
                <td data-label="Status"><span class="badge" :class="statusBadge(a.status)">{{ statusLabel(a.status) }}</span></td>
                <td data-label="Action">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-arrow-right" label="Advance status" :disabled="a.status==='completed' || a.status==='cancelled'" @click="advance(a)" />
                    <IconButton icon="bi bi-pencil" label="Edit appointment" @click="openForm(a)" />
                    <IconButton icon="bi bi-trash" label="Cancel appointment" tone="danger" @click="openCancel(a)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!pagedAppts.length">
                <td colspan="7">
                  <EmptyState icon="bi bi-calendar-x" title="No appointments found" message="No appointments match your filters.">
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
            v-for="a in pagedAppts"
            :key="a.id"
            :avatar="ini(a.patient?.name)"
            :title="a.patient?.name || '—'"
            :subtitle="a.doctor?.name || '—'"
            :id-tag="a.id"
            :status="statusLabel(a.status)"
            :status-class="statusBadge(a.status)"
          >
            <div class="entity-meta"><i class="bi bi-clock" aria-hidden="true"></i><span>{{ a.appointment_date }} · {{ a.appointment_time }}</span></div>
            <div class="entity-meta"><i class="bi bi-tag" aria-hidden="true"></i><span>{{ a.reason || 'No reason' }}</span></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-arrow-right" label="Advance status" :disabled="a.status==='completed' || a.status==='cancelled'" @click="advance(a)" />
                <IconButton icon="bi bi-pencil" label="Edit appointment" @click="openForm(a)" />
                <IconButton icon="bi bi-trash" label="Cancel appointment" tone="danger" @click="openCancel(a)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="!pagedAppts.length" icon="bi bi-calendar-x" title="No appointments found" message="No appointments match your filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} appointments</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit appointment' : 'New appointment'">
      <form class="rec-form" @submit.prevent="save" novalidate>
        <div class="form-group">
          <label class="form-label" for="a-patient">Patient</label>
          <select id="a-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
            <option value="" disabled>Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="a-doctor">Doctor</label>
          <select id="a-doctor" class="form-control form-select" :class="{ 'is-invalid': errors.doctor_id }" v-model="form.doctor_id" @change="loadSlots">
            <option value="" disabled>Select a doctor…</option>
            <option v-for="d in doctors" :key="d.id" :value="d.id">{{ d.name }} — {{ d.department?.name || '' }}</option>
          </select>
          <div v-if="errors.doctor_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.doctor_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="a-date">Date</label>
            <input id="a-date" class="form-control" type="date" :min="todayKey" v-model="form.appointment_date" @change="loadSlots" />
          </div>
          <div class="form-group">
            <label class="form-label" for="a-time">Time</label>
            <select id="a-time" class="form-control form-select" :class="{ 'is-invalid': errors.appointment_time }" v-model="form.appointment_time">
              <option value="" disabled>Select an available slot…</option>
              <option v-for="slot in slots" :key="slot" :value="slot">{{ slot }}</option>
            </select>
            <div v-if="errors.appointment_time" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.appointment_time }}</div>
            <div v-if="!slots.length && form.doctor_id && form.appointment_date" class="form-hint">No available slots for this doctor on the selected date.</div>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="a-reason">Reason</label>
          <input id="a-reason" class="form-control" v-model="form.reason" placeholder="e.g. Follow-up consultation" />
        </div>
      </form>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="showForm = false" :disabled="saving">Cancel</button>
        <button class="btn btn-primary" type="button" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showCancel"
      title="Cancel appointment?"
      :message="`This will cancel appointment ${cancelTarget?.id || ''} for ${cancelTarget?.patient?.name || 'this patient'}.`"
      confirm-text="Cancel Appointment"
      @confirm="confirmCancel"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import { receptionistService } from '../../services/receptionistService'
import { appointmentService } from '../../services/appointmentService'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DateFilter from '../../components/common/DateFilter.vue'

const route = useRoute()
const toast = useToast()

const tab = ref('all')
const search = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const view = ref('table')
const showForm = ref(false)
const showCancel = ref(false)
const editing = ref(null)
const cancelTarget = ref(null)
const saving = ref(false)
const loading = ref(false)
const errors = ref({})
const form = ref(blank())

const appointments = ref([])
const total = ref(0)
const lastPage = ref(1)
const patients = ref([])
const doctors = ref([])
const slots = ref([])

const tabs = [
  { key: 'all', label: 'All', icon: 'bi-collection' },
  { key: 'pending', label: 'Pending', icon: 'bi-hourglass-split' },
  { key: 'confirmed', label: 'Confirmed', icon: 'bi-calendar-check' },
  { key: 'completed', label: 'Completed', icon: 'bi-check2-all' },
  { key: 'cancelled', label: 'Cancelled', icon: 'bi-x-circle' },
]

const todayKey = new Date().toISOString().slice(0, 10)

function blank() {
  return { patient_id: '', doctor_id: '', appointment_date: todayKey, appointment_time: '', reason: '' }
}

const totalPages = computed(() => lastPage.value || 1)
const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * perPage + 1))
const end = computed(() => Math.min(currentPage.value * perPage, total.value))
const perPage = 10

const count = (k) => {
  if (k === 'all') return total.value
  return appointments.value.filter((a) => a.status === k).length
}

const metricCards = computed(() => [
  { id: 'total', label: 'Total', value: total.value, icon: 'bi bi-calendar-event', color: 'var(--info)' },
  { id: 'to-process', label: 'To process', value: count('pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'confirmed', label: 'Confirmed', value: count('confirmed'), icon: 'bi bi-calendar-check', color: 'var(--primary)' },
  { id: 'completed', label: 'Completed', value: count('completed'), icon: 'bi bi-check2-all', color: 'var(--success)' },
])

function switchTab(key) {
  tab.value = key
  currentPage.value = 1
}

const load = async () => {
  loading.value = true
  try {
    const res = await receptionistService.getAppointments({
      page: currentPage.value,
      search: search.value || undefined,
      status: tab.value === 'all' ? undefined : tab.value,
      date: dateFilter.value || undefined,
      per_page: perPage,
    })
    appointments.value = res?.data?.data ?? []
    total.value = res?.data?.total ?? 0
    lastPage.value = res?.data?.last_page ?? 1
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

watch(search, () => {
  currentPage.value = 1
  load()
})

watch(currentPage, () => load())

const hasActiveFilters = computed(() => Boolean(search.value || dateFilter.value))

const resetFilters = () => {
  search.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const ini = (n) => (n || 'NA').split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase() || 'NA'

function openForm(a) {
  editing.value = a ? a.id : null
  form.value = a
    ? { patient_id: a.patient_id, doctor_id: a.doctor_id, appointment_date: a.appointment_date, appointment_time: a.appointment_time, reason: a.reason || '' }
    : blank()
  errors.value = {}
  showForm.value = true
  if (form.value.doctor_id && form.value.appointment_date) loadSlots()
}

function validate() {
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Select a patient'
  if (!form.value.doctor_id) errs.doctor_id = 'Select a doctor'
  if (!form.value.appointment_time) errs.appointment_time = 'Select an available time slot'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function loadSlots() {
  if (!form.value.doctor_id || !form.value.appointment_date) return
  try {
    const res = await appointmentService.getAvailableSlots({
      doctor_id: form.value.doctor_id,
      date: form.value.appointment_date,
    })
    slots.value = res?.data ?? []
  } catch (error) {
    toast.error(error.message)
    slots.value = []
  }
}

async function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      patient_id: form.value.patient_id,
      doctor_id: form.value.doctor_id,
      appointment_date: form.value.appointment_date,
      appointment_time: form.value.appointment_time,
      reason: form.value.reason || undefined,
    }
    if (editing.value) {
      await receptionistService.updateAppointment(editing.value, payload)
      toast.success('Appointment updated')
    } else {
      await receptionistService.createAppointment(payload)
      toast.success('Appointment scheduled')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
    await load()
  } catch (error) {
    toast.error(error.message)
    saving.value = false
  }
}

async function advance(a) {
  if (a.status !== 'pending') return
  try {
    await receptionistService.updateAppointment(a.id, { status: 'confirmed' })
    toast.info(`${a.patient?.name} moved to ${statusLabel('confirmed')}`)
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

function openCancel(a) {
  cancelTarget.value = a
  showCancel.value = true
}

async function confirmCancel() {
  try {
    await receptionistService.cancelAppointment(cancelTarget.value.id, { reason: 'Cancelled at front desk' })
    toast.info(`Appointment ${cancelTarget.value.id} cancelled`)
    showCancel.value = false
    cancelTarget.value = null
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

const statusLabel = (s) =>
  ({ pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled' }[s] || s || '—')
const statusBadge = (s) =>
  ({ pending: 'badge-warning', confirmed: 'badge-info', completed: 'badge-success', cancelled: 'badge-danger' }[s] || 'badge-muted')

onMounted(async () => {
  load()
  try {
    const [patientsRes, doctorsRes] = await Promise.all([
      receptionistService.getPatients({ per_page: 100 }),
      appointmentService.getDoctorsByDepartment(),
    ])
    patients.value = patientsRes?.data?.data ?? []
    doctors.value = doctorsRes?.data ?? []
  } catch (error) {
    toast.error(error.message)
  }
  if (route.query.patient) {
    editing.value = null
    form.value = blank()
    const match = patients.value.find((p) => p.name === route.query.patient)
    if (match) form.value.patient_id = match.id
    showForm.value = true
  }
})
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.tab-count { background: var(--gray-100); color: var(--text-muted); font-size: 0.68rem; padding: 0.1rem 0.45rem; border-radius: 50px; margin-left: 0.2rem; }
.rec-form .form-group { margin-bottom: 0.9rem; }

.form-hint {
  font-size: 0.75rem;
  color: var(--text-muted);
  margin-top: 0.35rem;
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
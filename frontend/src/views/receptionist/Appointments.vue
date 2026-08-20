<template>
  <div class="page">
    <PageHeader :title="t('receptionist.appointments.pageTitle')" :subtitle="t('receptionist.appointments.pageSubtitle')">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-calendar-plus" aria-hidden="true"></i> {{ t('receptionist.appointments.newAppointment') }}</button>
      </template>
    </PageHeader>

    <DraggableStatGrid v-if="!loading && !error" :cards="metricCards" storage-key="receptionist-appointments-card-order" />

    <div class="tabs">
      <button v-for="tabItem in tabs" :key="tabItem.key" class="tab" :class="{active: tab===tabItem.key}" @click="switchTab(tabItem.key)">
        <i :class="tabItem.icon" aria-hidden="true"></i> {{ tabItem.label }} <span class="tab-count">{{ count(tabItem.key) }}</span>
      </button>
    </div>

    <div class="toolbar">
      <SearchInput v-model="search" :placeholder="t('receptionist.appointments.searchPlaceholder')" :label="t('receptionist.appointments.searchLabel')" />
      <DateFilter v-model="dateFilter" @update:model-value="currentPage = 1" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        {{ t('receptionist.appointments.clearFilters') }}
      </button>
      <ViewToggle v-model="view" storage-key="receptionist-appointments" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchAppts" />

      <template v-else-if="view === 'table'">
        <div v-if="pagedAppts.length" class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>{{ t('receptionist.appointments.colId') }}</th><th>{{ t('receptionist.appointments.colTime') }}</th><th>{{ t('receptionist.appointments.colPatient') }}</th><th>{{ t('receptionist.appointments.colDoctor') }}</th><th>{{ t('receptionist.appointments.colType') }}</th><th>{{ t('receptionist.appointments.colStatus') }}</th><th class="text-right">{{ t('receptionist.appointments.colAction') }}</th></tr></thead>
            <tbody>
              <tr v-for="a in pagedAppts" :key="a.id">
                <td data-label="ID"><span class="strong">{{ a.id }}</span></td>
                <td data-label="Time"><span class="muted">{{ apptWhen(a) }}</span></td>
                <td data-label="Patient">{{ nameOf(a.patient) }}</td>
                <td data-label="Doctor"><div class="cell-user"><div class="avatar sm"><i class="bi bi-person-badge" aria-hidden="true"></i></div><div class="name">{{ nameOf(a.doctor) }}</div></div></td>
                <td data-label="Type"><span class="muted">{{ a.type ?? '—' }}</span></td>
                <td data-label="Status"><span class="badge" :class="statusBadge(a.status)">{{ statusLabel(a.status) }}</span></td>
                <td data-label="Action">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-arrow-right" :label="t('receptionist.appointments.advanceStatus')" :disabled="['completed', 'cancelled'].includes(statusKey(a.status))" @click="advance(a)" />
                    <IconButton icon="bi bi-pencil" :label="t('receptionist.appointments.editAppointment')" @click="openForm(a)" />
                    <IconButton icon="bi bi-trash" :label="t('receptionist.appointments.cancelAppointment')" tone="danger" @click="openCancel(a)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="card-pad">
          <EmptyState icon="bi bi-calendar-x" :title="t('receptionist.appointments.noResultsTitle')" :message="t('receptionist.appointments.noResultsMessage')">
            <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">{{ t('receptionist.appointments.clearFilters') }}</button>
          </EmptyState>
        </div>
      </template>

      <div v-else class="card-pad">
        <div v-if="pagedAppts.length" class="list-grid">
          <DataCard
            v-for="a in pagedAppts"
            :key="a.id"
            :avatar="ini(nameOf(a.patient))"
            :title="nameOf(a.patient)"
            :subtitle="nameOf(a.doctor)"
            :id-tag="a.id"
            :status="statusLabel(a.status)"
            :status-class="statusBadge(a.status)"
          >
            <div class="entity-meta"><i class="bi bi-clock" aria-hidden="true"></i><span>{{ apptWhen(a) }}</span></div>
            <div class="entity-meta"><i class="bi bi-tag" aria-hidden="true"></i><span>{{ a.type ?? '—' }}</span></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-arrow-right" :label="t('receptionist.appointments.advanceStatus')" :disabled="['completed', 'cancelled'].includes(statusKey(a.status))" @click="advance(a)" />
                <IconButton icon="bi bi-pencil" :label="t('receptionist.appointments.editAppointment')" @click="openForm(a)" />
                <IconButton icon="bi bi-trash" :label="t('receptionist.appointments.cancelAppointment')" tone="danger" @click="openCancel(a)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-else icon="bi bi-calendar-x" :title="t('receptionist.appointments.noResultsTitle')" :message="t('receptionist.appointments.noResultsMessage')">
          <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">{{ t('receptionist.appointments.clearFilters') }}</button>
        </EmptyState>
      </div>

      <div v-if="!loading && !error" class="card-pad flex items-center table-footer">
        <span class="pagination-info">{{ t('receptionist.appointments.pagination', { start, end, total: filtered.length }) }}</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? t('receptionist.appointments.modalEditTitle') : t('receptionist.appointments.modalNewTitle')">
      <div v-if="errors.form" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        {{ errors.form }}
      </div>
      <form class="rec-form" @submit.prevent="save" novalidate>
        <div class="form-group">
          <label class="form-label" for="a-patient">{{ t('receptionist.appointments.labelPatient') }}</label>
          <input id="a-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" list="pat-list" :placeholder="t('receptionist.appointments.patientPlaceholder')" />
          <datalist id="pat-list"><option v-for="p in patients" :key="p.id" :value="nameOf(p.name)"></option></datalist>
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="a-doctor">{{ t('receptionist.appointments.labelDoctor') }}</label>
            <select id="a-doctor" class="form-control form-select" v-model="form.doctor">
              <option value="">{{ t('receptionist.appointments.labelDoctor') }}</option>
              <option v-for="d in doctors" :key="d.id" :value="nameOf(d.name)">{{ nameOf(d.name) }} — {{ d.dept ?? d.department ?? '' }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="a-type">{{ t('receptionist.appointments.labelType') }}</label>
            <select id="a-type" class="form-control form-select" v-model="form.type">
              <option value="Consultation">{{ t('receptionist.appointments.typeConsultation') }}</option><option value="Follow-up">{{ t('receptionist.appointments.typeFollowUp') }}</option><option value="Check-up">{{ t('receptionist.appointments.typeCheckup') }}</option><option value="X-Ray">{{ t('receptionist.appointments.typeXray') }}</option><option value="Lab">{{ t('receptionist.appointments.typeLab') }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="a-date">{{ t('receptionist.appointments.labelDate') }}</label>
            <input id="a-date" class="form-control" type="date" v-model="form.date" />
          </div>
          <div class="form-group">
            <label class="form-label" for="a-time">{{ t('receptionist.appointments.labelTime') }}</label>
            <input id="a-time" class="form-control" type="time" v-model="form.time" />
          </div>
        </div>
      </form>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="showForm = false" :disabled="saving">{{ t('receptionist.appointments.cancel') }}</button>
        <button class="btn btn-primary" type="button" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ t('receptionist.appointments.save') }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showCancel"
      :title="t('receptionist.appointments.cancelTitle')"
      :message="t('receptionist.appointments.cancelMessage', { id: cancelTarget?.id || '', patient: nameOf(cancelTarget?.patient) || t('receptionist.appointments.thisPatient') })"
      :confirm-text="t('receptionist.appointments.confirmCancel')"
      @confirm="confirmCancel"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { toDateKey, getInitials, formatDateTime } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import { APPOINTMENT_STATUSES } from '../../utils/constants.js'
import { getAppointments, createAppointment, updateAppointment, updateAppointmentStatus } from '../../services/appointmentService'
import { getPatients } from '../../services/patientService'
import { getDoctors } from '../../services/doctorService'

const route = useRoute()
const toast = useToast()
const { t } = useI18n()

const tab = ref('all')
const search = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const view = ref('table')
const showForm = ref(false)
const showCancel = ref(false)
const editing = ref(null)
const cancelTarget = ref(null)
const saving = ref(false)
const errors = ref({})

const loading = ref(false)
const error = ref('')

const appts = ref([])
const patients = ref([])
const doctors = ref([])

const form = ref(blank())

const statusKey = (s) => String(s || '').trim().toLowerCase()

const statusLabel = (s) =>
  ({ pending: 'Pending', confirmed: 'Confirmed', completed: 'Completed', cancelled: 'Cancelled', scheduled: 'Scheduled', waiting: 'Waiting', 'checked-in': 'Checked in', 'in-consultation': 'In consultation' }[statusKey(s)] || s || '—')

const statusBadge = (s) =>
  ({ pending: 'badge-warning', confirmed: 'badge-success', completed: 'badge-success', cancelled: 'badge-danger', scheduled: 'badge-info', waiting: 'badge-warning', 'checked-in': 'badge-primary', 'in-consultation': 'badge-purple' }[statusKey(s)] || 'badge-muted')

const statusIcon = (s) =>
  ({ pending: 'bi-hourglass-split', confirmed: 'bi-calendar-check', completed: 'bi-check2-all', cancelled: 'bi-x-circle' }[statusKey(s)] || 'bi-circle')

const tabs = [
  { key: 'all', label: t('receptionist.appointments.tabAll'), icon: 'bi-collection' },
  ...APPOINTMENT_STATUSES.map((s) => ({ key: s, label: statusLabel(s), icon: statusIcon(s) })),
]

const todayStr = () => toDateKey(new Date())

function blank() {
  return { patient: '', doctor: doctors.value[0]?.name ?? '', type: 'Consultation', date: todayStr(), time: '09:00' }
}

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

const nameOf = (v) => {
  if (v && typeof v === 'object') return v.name ?? v.full_name ?? ''
  return v ?? ''
}

const apptWhen = (a) => {
  if (a.scheduled_at ?? a.scheduledAt) return formatDateTime(a.scheduled_at ?? a.scheduledAt)
  const date = a.date || a.appointment_date || '—'
  const time = a.time || a.appointment_time || ''
  return time ? `${date} · ${time}` : date
}

async function fetchAppts() {
  loading.value = true
  error.value = ''
  try {
    appts.value = toList(await getAppointments())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function fetchPatients() {
  try {
    patients.value = toList(await getPatients())
  } catch {
    patients.value = []
  }
}

async function fetchDoctors() {
  try {
    doctors.value = toList(await getDoctors())
  } catch {
    doctors.value = []
  }
}

const count = (k) => (k === 'all' ? appts.value.length : appts.value.filter((a) => statusKey(a.status) === k).length)

const metricCards = computed(() => [
  { id: 'total', label: t('receptionist.appointments.metricTotal'), value: count('all'), icon: 'bi bi-calendar-event', color: 'var(--info)' },
  { id: 'to-process', label: t('receptionist.appointments.metricToProcess'), value: count('pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'confirmed', label: 'Confirmed', value: count('confirmed'), icon: 'bi bi-calendar-check', color: 'var(--success)' },
  { id: 'completed', label: t('receptionist.appointments.metricCompleted'), value: count('completed'), icon: 'bi bi-check2-all', color: 'var(--success)' },
])

function switchTab(key) {
  tab.value = key
  currentPage.value = 1
}

const filtered = computed(() =>
  appts.value
    .filter((a) => {
      const q = search.value.toLowerCase()
      const patient = nameOf(a.patient).toLowerCase()
      const doctor = nameOf(a.doctor).toLowerCase()
      return (
        (tab.value === 'all' || statusKey(a.status) === tab.value) &&
        (!q || patient.includes(q) || doctor.includes(q)) &&
        (!dateFilter.value || toDateKey(a.date ?? a.appointment_date ?? a.scheduled_at) === dateFilter.value)
      )
    })
    .slice()
    .sort(
      (a, b) =>
        String(a.date ?? a.appointment_date ?? a.scheduled_at ?? '').localeCompare(String(b.date ?? b.appointment_date ?? b.scheduled_at ?? '')) ||
        String(a.time ?? a.appointment_time ?? '').localeCompare(String(b.time ?? b.appointment_time ?? ''))
    )
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedAppts = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const hasActiveFilters = computed(() => Boolean(search.value || dateFilter.value))

const ini = (n) => getInitials(n)

const resetFilters = () => {
  search.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

function openForm(a) {
  editing.value = a ? a.id ?? null : null
  form.value = a
    ? { patient: nameOf(a.patient), doctor: nameOf(a.doctor), type: a.type ?? 'Consultation', date: a.date ?? a.appointment_date ?? todayStr(), time: a.time ?? a.appointment_time ?? '09:00' }
    : blank()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient.trim()) errs.patient = t('receptionist.appointments.errPatientName')
  errors.value = errs
  return Object.keys(errs).length === 0
}

function payload() {
  const f = form.value
  return { patient: f.patient, doctor: f.doctor, type: f.type, date: f.date, time: f.time }
}

async function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) {
      await updateAppointment(editing.value, payload())
      toast.success(t('receptionist.appointments.toastUpdated'))
    } else {
      await createAppointment(payload())
      toast.success(t('receptionist.appointments.toastScheduled'))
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

const ORDER = ['pending', 'confirmed', 'completed']

async function advance(a) {
  const i = ORDER.indexOf(statusKey(a.status))
  if (i === -1 || i >= ORDER.length - 1) return
  const next = ORDER[i + 1]
  try {
    await updateAppointmentStatus(a.id, next)
    toast.info(t('receptionist.appointments.toastMoved', { patient: nameOf(a.patient) || 'Patient', status: statusLabel(next) }))
    await fetchAppts()
  } catch (e) {
    toast.error(e.message)
  }
}

function openCancel(a) {
  cancelTarget.value = a
  showCancel.value = true
}

async function confirmCancel() {
  if (!cancelTarget.value) return
  try {
    await updateAppointmentStatus(cancelTarget.value.id, 'cancelled')
    toast.info(t('receptionist.appointments.toastCancelled', { id: cancelTarget.value.id ?? '' }))
    showCancel.value = false
    cancelTarget.value = null
    await fetchAppts()
  } catch (e) {
    toast.error(e.message)
  }
}

watch([search, dateFilter], () => {
  currentPage.value = 1
})

onMounted(() => {
  fetchAppts()
  fetchPatients()
  fetchDoctors()
  if (route.query.patient) {
    editing.value = null
    form.value = blank()
    form.value.patient = String(route.query.patient)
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

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}

.alert-danger {
  margin-bottom: 1rem;
}
</style>
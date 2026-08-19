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
      <template v-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>ID</th><th>Time</th><th>Patient</th><th>Doctor</th><th>Type</th><th>Status</th><th class="text-right">Action</th></tr></thead>
            <tbody>
              <tr v-for="a in pagedAppts" :key="a.id">
                <td data-label="ID"><span class="strong">{{ a.id }}</span></td>
                <td data-label="Time"><span class="muted">{{ a.time }}</span></td>
                <td data-label="Patient">{{ a.patient }}</td>
                <td data-label="Doctor"><div class="cell-user"><div class="avatar sm"><i class="bi bi-person-badge" aria-hidden="true"></i></div><div class="name">{{ a.doctor }}</div></div></td>
                <td data-label="Type"><span class="muted">{{ a.type }}</span></td>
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
            :avatar="ini(a.patient)"
            :title="a.patient"
            :subtitle="a.doctor"
            :id-tag="a.id"
            :status="statusLabel(a.status)"
            :status-class="statusBadge(a.status)"
          >
            <div class="entity-meta"><i class="bi bi-clock" aria-hidden="true"></i><span>{{ a.time }}</span></div>
            <div class="entity-meta"><i class="bi bi-tag" aria-hidden="true"></i><span>{{ a.type }}</span></div>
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

      <div class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} appointments</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit appointment' : 'New appointment'">
      <form class="rec-form" @submit.prevent="save" novalidate>
        <div class="form-group">
          <label class="form-label" for="a-patient">Patient</label>
          <input id="a-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" list="pat-list" placeholder="Patient name" />
          <datalist id="pat-list"><option v-for="p in reception.patients" :key="p.id" :value="p.name"></option></datalist>
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="a-doctor">Doctor</label>
            <select id="a-doctor" class="form-control form-select" v-model="form.doctor">
              <option v-for="d in reception.doctors" :key="d.id" :value="d.name">{{ d.name }} — {{ d.dept }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="a-type">Type</label>
            <select id="a-type" class="form-control form-select" v-model="form.type">
              <option>Consultation</option><option>Follow-up</option><option>Check-up</option><option>X-Ray</option><option>Lab</option>
            </select>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="a-date">Date</label>
            <input id="a-date" class="form-control" type="date" v-model="form.date" />
          </div>
          <div class="form-group">
            <label class="form-label" for="a-time">Time</label>
            <input id="a-time" class="form-control" type="time" v-model="form.time" />
          </div>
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
      :message="`This will cancel appointment ${cancelTarget?.id || ''} for ${cancelTarget?.patient || 'this patient'}.`"
      confirm-text="Cancel Appointment"
      @confirm="confirmCancel"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { toDateKey } from '../../utils/formatters.js'
import { reception, today, statusBadge, statusLabel, addAppointment } from './data.js'

const route = useRoute()
const toast = useToast()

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
const form = ref(blank())

const tabs = [
  { key: 'all', label: 'All', icon: 'bi-collection' },
  { key: 'scheduled', label: 'Scheduled', icon: 'bi-calendar-event' },
  { key: 'waiting', label: 'Waiting', icon: 'bi-hourglass-split' },
  { key: 'in-consultation', label: 'In consult', icon: 'bi-person-video3' },
  { key: 'completed', label: 'Completed', icon: 'bi-check2-all' },
]

function blank() {
  return { patient: '', doctor: reception.doctors[0].name, type: 'Consultation', date: today(), time: '09:00' }
}
const count = (k) => (k === 'all' ? reception.appointments.length : reception.appointments.filter((a) => a.status === k).length)

const metricCards = computed(() => [
  { id: 'total', label: 'Total', value: reception.appointments.length, icon: 'bi bi-calendar-event', color: 'var(--info)' },
  { id: 'to-process', label: 'To process', value: count('waiting') + count('checked-in'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'in-consult', label: 'In consult', value: count('in-consultation'), icon: 'bi bi-person-video3', color: 'var(--purple)' },
  { id: 'completed', label: 'Completed', value: count('completed'), icon: 'bi bi-check2-all', color: 'var(--success)' },
])

function switchTab(key) {
  tab.value = key
  currentPage.value = 1
}

const filtered = computed(() =>
  reception.appointments
    .filter(
      (a) =>
        (tab.value === 'all' || a.status === tab.value) &&
        (!search.value || (a.patient + a.doctor).toLowerCase().includes(search.value.toLowerCase())) &&
        (!dateFilter.value || toDateKey(a.date) === dateFilter.value)
    )
    .slice()
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedAppts = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const hasActiveFilters = computed(() => Boolean(search.value || dateFilter.value))

const ini = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

const resetFilters = () => {
  search.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

function openForm(a) {
  editing.value = a ? a.id : null
  form.value = a ? { patient: a.patient, doctor: a.doctor, type: a.type, date: a.date, time: a.time } : blank()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient.trim()) errs.patient = 'Patient name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = reception.appointments.findIndex((x) => x.id === editing.value)
      if (i > -1) reception.appointments[i] = { ...reception.appointments[i], ...form.value }
      toast.success('Appointment updated')
    } else {
      addAppointment(form.value)
      toast.success('Appointment scheduled')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

function advance(a) {
  const order = ['scheduled', 'checked-in', 'in-consultation', 'completed']
  const i = order.indexOf(a.status)
  if (i > -1 && i < order.length - 1) {
    a.status = order[i + 1]
    toast.info(`${a.patient} moved to ${statusLabel(a.status)}`)
  }
}

function openCancel(a) {
  cancelTarget.value = a
  showCancel.value = true
}

function confirmCancel() {
  const i = reception.appointments.findIndex((x) => x.id === cancelTarget.value.id)
  if (i > -1) reception.appointments[i].status = 'cancelled'
  toast.info(`Appointment ${cancelTarget.value.id} cancelled`)
  showCancel.value = false
  cancelTarget.value = null
}

onMounted(() => {
  if (route.query.patient) {
    editing.value = null
    form.value = blank()
    form.value.patient = route.query.patient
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
</style>

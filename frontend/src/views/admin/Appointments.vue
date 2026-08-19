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

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-appointments-card-order" />

    <!-- Toolbar -->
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

    <!-- Table / Card list -->
    <div class="card view-fade">
      <template v-if="view === 'table'">
        <div class="table-wrap">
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
              <tr v-for="a in pagedAppts" :key="a.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ ini(a.patient) }}</div>
                    <div class="name">{{ a.patient }}</div>
                  </div>
                </td>
                <td data-label="Doctor">{{ a.doctor }}</td>
                <td data-label="Date &amp; Time"><span class="muted">{{ a.date }} · {{ a.time }}</span></td>
                <td data-label="Dept">{{ a.dept }}</td>
                <td data-label="Status"><StatusBadge :status="a.status" /></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View appointment" @click="openView(a)" />
                    <IconButton icon="bi bi-pencil" label="Edit appointment" @click="openForm(a)" />
                    <IconButton icon="bi bi-trash" label="Delete appointment" tone="danger" @click="openDelete(a)" />
                  </div>
                </td>
              </tr>
              <tr v-if="pagedAppts.length === 0">
                <td colspan="6">
                  <EmptyState icon="bi bi-calendar-x" title="No appointments found" message="Try adjusting your search or filters.">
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
            :id-tag="`Appointment #${a.id}`"
            :status="a.status"
          >
            <div class="entity-meta"><i class="bi bi-calendar-event" aria-hidden="true"></i><span>{{ a.date }}</span><strong>{{ a.time }}</strong></div>
            <div class="entity-meta"><i class="bi bi-hospital" aria-hidden="true"></i><span>{{ a.dept }}</span></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-eye" label="View appointment" @click="openView(a)" />
                <IconButton icon="bi bi-pencil" label="Edit appointment" @click="openForm(a)" />
                <IconButton icon="bi bi-trash" label="Delete appointment" tone="danger" @click="openDelete(a)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="pagedAppts.length === 0" icon="bi bi-calendar-x" title="No appointments found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} appointments</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Appointment' : 'New Appointment'">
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
            <input id="ap-date" class="form-control" v-model="form.date" placeholder="e.g. Aug 20" />
          </div>
          <div class="form-group">
            <label class="form-label" for="ap-time">Time</label>
            <input id="ap-time" class="form-control" v-model="form.time" placeholder="e.g. 09:30" />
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

    <!-- View modal -->
    <AppModal v-model="showView" :title="`Appointment #${viewing?.id || ''}`">
      <div v-if="viewing" class="view-grid">
        <div class="view-field">
          <span class="view-label">Patient</span>
          <span class="view-value">{{ viewing.patient }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Doctor</span>
          <span class="view-value">{{ viewing.doctor }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Date &amp; Time</span>
          <span class="view-value">{{ viewing.date }} · {{ viewing.time }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Department</span>
          <span class="view-value">{{ viewing.dept }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Status</span>
          <span class="view-value"><StatusBadge :status="viewing.status" /></span>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete appointment?"
      :message="`This will permanently cancel and remove the appointment for ${deleteTarget?.patient || 'this patient'}. This action cannot be undone.`"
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
import DateFilter from '../../components/common/DateFilter.vue'
import { toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const departments = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Oncology', 'Radiology']
const statusOptions = ['Confirmed', 'Pending', 'Completed', 'Cancelled']

const search = ref('')
const filter = ref('')
const dateFilter = ref('')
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

const appts = ref([
  { id: 1, patient: 'Sarah Johnson', doctor: 'Dr. John Doe', date: 'Aug 18', time: '09:30', dept: 'Cardiology', status: 'Confirmed' },
  { id: 2, patient: 'Michael Chen', doctor: 'Dr. Maria Garcia', date: 'Aug 18', time: '10:00', dept: 'Neurology', status: 'Pending' },
  { id: 3, patient: 'Emily Davis', doctor: 'Dr. Lucy Smith', date: 'Aug 18', time: '11:15', dept: 'Pediatrics', status: 'Completed' },
  { id: 4, patient: 'Robert Wilson', doctor: 'Dr. Ahmed Khan', date: 'Aug 18', time: '13:00', dept: 'Orthopedics', status: 'Cancelled' },
  { id: 5, patient: 'Amanda Lee', doctor: 'Dr. Lucy Smith', date: 'Aug 19', time: '09:00', dept: 'Pediatrics', status: 'Confirmed' },
  { id: 6, patient: 'David Brown', doctor: 'Dr. Nina Patel', date: 'Aug 19', time: '14:30', dept: 'Oncology', status: 'Pending' },
])

const form = ref(blankForm())

function blankForm() {
  return { patient: '', doctor: '', date: '', time: '', dept: departments[0], status: 'Confirmed' }
}

function openForm(a) {
  editing.value = a ? a.id : null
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

function saveAppt() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = appts.value.findIndex((x) => x.id === editing.value)
      if (i > -1) appts.value[i] = { ...appts.value[i], ...form.value }
      toast.success('Appointment updated successfully')
    } else {
      const id = Math.max(0, ...appts.value.map((x) => x.id)) + 1
      appts.value.unshift({ ...form.value, id })
      toast.success('Appointment booked successfully')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

function openView(a) {
  viewing.value = a
  showView.value = true
}

function openDelete(a) {
  deleteTarget.value = a
  showDelete.value = true
}

function confirmDelete() {
  appts.value = appts.value.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Appointment for ${deleteTarget.value.patient} deleted`)
  showDelete.value = false
  deleteTarget.value = null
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
    const matchSearch = !q || a.patient.toLowerCase().includes(q) || a.doctor.toLowerCase().includes(q)
    const matchStatus = !filter.value || a.status === filter.value
    const matchDate = !dateFilter.value || toDateKey(a.date) === dateFilter.value
    return matchSearch && matchStatus && matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedAppts = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const countBy = (s) => appts.value.filter((a) => a.status === s).length

const metricCards = computed(() => [
  { id: 'today', label: 'Today', value: appts.value.length, icon: 'bi bi-calendar-check', color: 'var(--primary)' },
  { id: 'completed', label: 'Completed', value: countBy('Completed'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'pending', label: 'Pending', value: countBy('Pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'cancelled', label: 'Cancelled', value: countBy('Cancelled'), icon: 'bi bi-x-circle', color: 'var(--danger)' },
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
</style>

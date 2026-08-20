<template>
  <div class="page">
    <PageHeader title="Queue" subtitle="Live patient flow and token management.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openToken()">
          <i class="bi bi-ticket-detailed" aria-hidden="true"></i>
          Generate Token
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-queue-card-order" />

    <!-- Next banner -->
    <div v-if="next" class="next-banner">
      <div class="next-icon"><i class="bi bi-broadcast-pin" aria-hidden="true"></i></div>
      <div>
        <div class="strong">Next in line</div>
        <div class="muted" style="font-size: 13px">{{ next.patient?.name || '—' }} &middot; {{ next.department?.name || '—' }}</div>
      </div>
      <span class="token next-token">{{ next.token }}</span>
    </div>

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by token, patient, doctor…" label="Search queue" />
      <select class="form-select" v-model="filter" aria-label="Filter by status" @change="onFilterChange">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ statusLabel(s) }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="queue" />
    </div>

    <!-- Queue table -->
    <div class="card view-fade">
      <template v-if="view === 'table'">
        <LoadingState v-if="queueStore.loading" text="Loading queue…" :rows="4" />
        <div v-else class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Department</th>
                <th>Doctor</th>
                <th>Time</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="q in queueStore.list" :key="q.id">
                <td data-label="Token"><span class="token table-token">{{ q.token }}</span></td>
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ getInitials(q.patient?.name) }}</div>
                    <div class="name">{{ q.patient?.name || '—' }}</div>
                  </div>
                </td>
                <td data-label="Department">{{ q.department?.name || '—' }}</td>
                <td data-label="Doctor">{{ q.doctor?.name || '—' }}</td>
                <td data-label="Time"><span class="muted">{{ q.created_at ? formatTime(q.created_at) : '—' }}</span></td>
                <td data-label="Status"><span class="badge" :class="statusClass(q.status)">{{ statusLabel(q.status) }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton v-if="canAdvance(q)" :icon="q.status === 'waiting' ? 'bi bi-person-check' : 'bi bi-check-lg'" :label="q.status === 'waiting' ? 'Start consultation' : 'Mark as served'" @click="advance(q)" />
                    <IconButton v-if="q.status === 'waiting'" icon="bi bi-x-circle" label="Mark as no-show" tone="danger" @click="noShow(q)" />
                  </div>
                </td>
              </tr>
              <tr v-if="queueStore.list.length === 0">
                <td colspan="7">
                  <EmptyState icon="bi bi-ticket" title="No tokens found" message="Try adjusting your search or filters.">
                    <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <!-- Queue cards -->
      <div v-else class="card-pad">
        <LoadingState v-if="queueStore.loading" text="Loading queue…" :rows="4" />
        <template v-else>
          <div class="grid grid-3">
            <div class="card card-pad queue-card" v-for="q in queueStore.list" :key="q.id">
              <div class="flex items-center justify-between queue-head">
                <span class="token">{{ q.token }}</span>
                <span class="badge" :class="statusClass(q.status)">{{ statusLabel(q.status) }}</span>
              </div>
              <div class="queue-patient">{{ q.patient?.name || '—' }}</div>
              <div class="muted queue-meta">{{ q.department?.name || '—' }} &middot; {{ q.doctor?.name || '—' }}</div>
              <div class="flex items-center justify-between queue-foot">
                <span class="muted queue-time"><i class="bi bi-clock" aria-hidden="true"></i> {{ q.created_at ? formatTime(q.created_at) : '—' }}</span>
                <div class="row-actions">
                  <IconButton v-if="canAdvance(q)" :icon="q.status === 'waiting' ? 'bi bi-person-check' : 'bi bi-check-lg'" :label="q.status === 'waiting' ? 'Start consultation' : 'Mark as served'" @click="advance(q)" />
                  <IconButton v-if="q.status === 'waiting'" icon="bi bi-x-circle" label="Mark as no-show" tone="danger" @click="noShow(q)" />
                </div>
              </div>
            </div>
          </div>
          <EmptyState v-if="queueStore.list.length === 0" icon="bi bi-ticket" title="No tokens found" message="Try adjusting your search or filters.">
            <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </template>
      </div>

      <!-- Pagination -->
      <div v-if="queueStore.pagination.last_page > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ queueStore.pagination.total }} tokens</span>
        <AppPagination :current-page="queueStore.pagination.current_page" :total-pages="queueStore.pagination.last_page" @change="goPage" />
      </div>
    </div>

    <!-- Generate token modal -->
    <AppModal v-model="showToken" title="Generate Token">
      <form @submit.prevent="createToken" novalidate>
        <div class="form-group">
          <label class="form-label" for="q-patient">Patient</label>
          <select id="q-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="tokenForm.patient_id">
            <option value="">Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }} <template v-if="p.patient_number">(#{{ p.patient_number }})</template></option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="q-dept">Department</label>
            <select id="q-dept" class="form-control form-select" v-model="tokenForm.department_id" @change="onDeptChange">
              <option value="">Select a department…</option>
              <option v-for="d in departments" :key="d.id" :value="d.id">{{ d.name }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="q-doctor">Doctor</label>
            <select id="q-doctor" class="form-control form-select" v-model="tokenForm.doctor_id">
              <option value="">On call</option>
              <option v-for="doc in availableDoctors" :key="doc.id" :value="doc.id">{{ doc.name }}</option>
            </select>
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showToken = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="createToken" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-ticket-detailed" aria-hidden="true"></i>
          Generate Token
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useQueueStore } from '../../stores/queueStore'
import { usePatientStore } from '../../stores/patientStore'
import { useDoctorStore } from '../../stores/doctorStore'
import { departmentService } from '../../services/departmentService'
import { getInitials } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'

const toast = useToast()
const queueStore = useQueueStore()
const patientStore = usePatientStore()
const doctorStore = useDoctorStore()

const statusOptions = ['waiting', 'in_consultation', 'served', 'no_show']

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const statusClass = (s) => {
  const v = String(s || '').toLowerCase()
  if (v === 'in_consultation') return 'badge-info'
  if (v === 'served') return 'badge-success'
  if (v === 'no_show') return 'badge-danger'
  return 'badge-warning'
}

const search = ref('')
const filter = ref('')
const view = ref('table')
const currentPage = ref(1)
const PER_PAGE = 20

const departments = ref([])
const doctors = ref([])

const saving = ref(false)
const showToken = ref(false)
const errors = ref({})

const tokenForm = ref(blankToken())

const next = computed(() => queueStore.next)

function blankToken() {
  return { patient_id: '', department_id: '', doctor_id: '' }
}

const availableDoctors = computed(() => {
  if (!tokenForm.value.department_id) return doctors.value
  return doctors.value.filter((doc) => doc.department?.id === tokenForm.value.department_id || doc.department_id === tokenForm.value.department_id)
})

function onDeptChange() {
  if (!availableDoctors.value.some((d) => d.id === tokenForm.value.doctor_id)) tokenForm.value.doctor_id = ''
}

function openToken() {
  tokenForm.value = blankToken()
  errors.value = {}
  showToken.value = true
}

async function createToken() {
  if (saving.value) return
  if (!tokenForm.value.patient_id) {
    errors.value = { patient_id: 'Please select a patient' }
    return
  }
  saving.value = true
  try {
    const res = await queueStore.addQueue({
      patient_id: tokenForm.value.patient_id,
      department_id: tokenForm.value.department_id,
      doctor_id: tokenForm.value.doctor_id || null,
    })
    const token = res?.token || ''
    toast.success(`Token ${token} generated`)
    showToken.value = false
    currentPage.value = 1
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

const canAdvance = (q) => ['waiting', 'in_consultation'].includes(String(q.status || '').toLowerCase())

async function advance(q) {
  try {
    const status = String(q.status || '').toLowerCase() === 'waiting' ? 'in_consultation' : 'served'
    await queueStore.updateStatus(q.id, status)
    toast.success(`Token ${q.token} moved to ${statusLabel(status)}`)
  } catch (error) {
    toast.error(error.message)
  }
}

async function noShow(q) {
  try {
    await queueStore.updateStatus(q.id, 'no_show')
    toast.success(`Token ${q.token} marked as no-show`)
  } catch (error) {
    toast.error(error.message)
  }
}

const resetFilters = () => {
  search.value = ''
  filter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filter.value))

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await queueStore.fetchQueues({
      search: search.value,
      status: filter.value,
      page: currentPage.value,
      per_page: PER_PAGE,
    })
    await queueStore.fetchNext()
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
    const [deptRes] = await Promise.all([
      departmentService.getDepartments({ per_page: 100 }),
      patientStore.fetchPatients({ per_page: 100, page: 1 }),
    ])
    departments.value = deptRes?.data?.data ?? deptRes?.data ?? []
    await doctorStore.fetchDoctors({ per_page: 100, page: 1 })
    doctors.value = doctorStore.list
  } catch (error) {
    toast.error(error.message)
  }
}

const formatTime = (value) => {
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
}

onMounted(() => {
  load()
  loadFormData()
})

const start = computed(() => (queueStore.pagination.total === 0 ? 0 : (queueStore.pagination.current_page - 1) * queueStore.pagination.per_page + 1))
const end = computed(() => Math.min(queueStore.pagination.current_page * queueStore.pagination.per_page, queueStore.pagination.total))

const waitingCount = computed(() => queueStore.list.filter((q) => String(q.status || '').toLowerCase() === 'waiting').length)
const servingCount = computed(() => queueStore.list.filter((q) => String(q.status || '').toLowerCase() === 'in_consultation').length)
const servedCount = computed(() => queueStore.list.filter((q) => String(q.status || '').toLowerCase() === 'served').length)

const metricCards = computed(() => [
  { id: 'waiting', label: 'Waiting', value: waitingCount.value, icon: 'bi bi-people', color: 'var(--primary)' },
  { id: 'in-consultation', label: 'In Consultation', value: servingCount.value, icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'served-today', label: 'Served', value: servedCount.value, icon: 'bi bi-check2-all', color: 'var(--success)' },
  { id: 'next-token', label: 'Next Up', value: next.value?.token || '—', icon: 'bi bi-broadcast-pin', color: 'var(--warning)' },
])
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.next-banner {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-left: 4px solid var(--primary);
  border-radius: var(--radius);
  padding: 0.85rem 1.1rem;
  margin-bottom: 1.25rem;
  box-shadow: var(--shadow-xs);
}

.next-icon {
  width: 40px;
  height: 40px;
  min-width: 40px;
  border-radius: 10px;
  background: var(--primary-soft);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.1rem;
}

.next-token {
  margin-left: auto;
  font-size: 1.4rem;
}

.table-token {
  font-size: 0.95rem;
}

.queue-head {
  margin-bottom: 0.65rem;
}

.queue-patient {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.queue-meta {
  font-size: 12.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-top: 2px;
}

.queue-foot {
  margin-top: 0.85rem;
}

.queue-time {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.token {
  font-size: 1.3rem;
  font-weight: 800;
  color: var(--primary);
  letter-spacing: 1px;
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
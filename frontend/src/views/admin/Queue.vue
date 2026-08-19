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

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by token, patient, doctor…" label="Search queue" />
      <select class="form-select" v-model="filter" aria-label="Filter by status">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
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
        <div class="table-wrap">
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
              <tr v-for="q in filteredQueue" :key="q.token">
                <td data-label="Token"><span class="token table-token">{{ q.token }}</span></td>
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ ini(q.patient) }}</div>
                    <div class="name">{{ q.patient }}</div>
                  </div>
                </td>
                <td data-label="Department">{{ q.dept }}</td>
                <td data-label="Doctor">Dr. {{ q.doctor }}</td>
                <td data-label="Time"><span class="muted">{{ q.time }}</span></td>
                <td data-label="Status"><span class="badge" :class="statusClass(q.status)">{{ q.status }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton v-if="q.status !== 'Served'" icon="bi bi-check-lg" label="Mark as served" @click="markServed(q)" />
                    <IconButton icon="bi bi-x-lg" label="Remove token" tone="danger" @click="openDelete(q)" />
                  </div>
                </td>
              </tr>
              <tr v-if="filteredQueue.length === 0">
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
        <div class="grid grid-3">
          <div class="card card-pad queue-card" v-for="q in filteredQueue" :key="q.token">
            <div class="flex items-center justify-between queue-head">
              <span class="token">{{ q.token }}</span>
              <span class="badge" :class="statusClass(q.status)">{{ q.status }}</span>
            </div>
            <div class="queue-patient">{{ q.patient }}</div>
            <div class="muted queue-meta">{{ q.dept }} · Dr. {{ q.doctor }}</div>
            <div class="flex items-center justify-between queue-foot">
              <span class="muted queue-time"><i class="bi bi-clock" aria-hidden="true"></i> {{ q.time }}</span>
              <div class="row-actions">
                <IconButton v-if="q.status !== 'Served'" icon="bi bi-check-lg" label="Mark as served" @click="markServed(q)" />
                <IconButton icon="bi bi-x-lg" label="Remove token" tone="danger" @click="openDelete(q)" />
              </div>
            </div>
          </div>
        </div>
        <EmptyState v-if="filteredQueue.length === 0" icon="bi bi-ticket" title="No tokens found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>
    </div>

    <!-- Generate token modal -->
    <AppModal v-model="showToken" title="Generate Token">
      <form @submit.prevent="createToken" novalidate>
        <div class="form-group">
          <label class="form-label" for="q-patient">Patient name</label>
          <input id="q-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="tokenForm.patient" placeholder="e.g. Sarah Johnson" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="q-dept">Department</label>
            <select id="q-dept" class="form-control form-select" v-model="tokenForm.dept">
              <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="q-doctor">Doctor</label>
            <input id="q-doctor" class="form-control" v-model="tokenForm.doctor" placeholder="e.g. John Doe" />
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

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Remove token?"
      :message="`This will remove token ${deleteTarget?.token || ''} for ${deleteTarget?.patient || 'this patient'} from the queue.`"
      confirm-text="Remove"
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
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'

const toast = useToast()

const departments = ['Cardiology', 'Neurology', 'Pediatrics', 'Orthopedics', 'Oncology']
const statusOptions = ['Waiting', 'In Consultation', 'Served']

const search = ref('')
const filter = ref('')
const view = ref('table')

const saving = ref(false)
const showToken = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const errors = ref({})

const queue = ref([
  { token: 'A-042', patient: 'Sarah Johnson', dept: 'Cardiology', doctor: 'John Doe', time: '09:32', status: 'In Consultation' },
  { token: 'A-043', patient: 'Michael Chen', dept: 'Neurology', doctor: 'Maria Garcia', time: '09:40', status: 'Waiting' },
  { token: 'A-044', patient: 'Emily Davis', dept: 'Pediatrics', doctor: 'Lucy Smith', time: '09:45', status: 'Waiting' },
  { token: 'A-045', patient: 'Robert Wilson', dept: 'Orthopedics', doctor: 'Ahmed Khan', time: '09:50', status: 'Waiting' },
  { token: 'A-046', patient: 'Amanda Lee', dept: 'Pediatrics', doctor: 'Lucy Smith', time: '09:55', status: 'Served' },
  { token: 'A-047', patient: 'David Brown', dept: 'Oncology', doctor: 'Nina Patel', time: '10:00', status: 'Waiting' },
])

const tokenForm = ref(blankToken())

function blankToken() {
  return { patient: '', dept: departments[0], doctor: '' }
}

function openToken() {
  tokenForm.value = blankToken()
  errors.value = {}
  showToken.value = true
}

function createToken() {
  if (saving.value) return
  if (!tokenForm.value.patient.trim()) {
    errors.value = { patient: 'Patient name is required' }
    return
  }
  saving.value = true
  setTimeout(() => {
    const last = queue.value[0]?.token || 'A-040'
    const num = parseInt(last.split('-')[1], 10) + 1
    const now = new Date()
    const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
    queue.value.unshift({
      token: `A-${String(num).padStart(3, '0')}`,
      patient: tokenForm.value.patient,
      dept: tokenForm.value.dept,
      doctor: tokenForm.value.doctor || 'On Call',
      time,
      status: 'Waiting',
    })
    saving.value = false
    showToken.value = false
    toast.success(`Token A-${String(num).padStart(3, '0')} generated for ${tokenForm.value.patient}`)
  }, 400)
}

function markServed(q) {
  q.status = 'Served'
  toast.success(`Token ${q.token} marked as served`)
}

function openDelete(q) {
  deleteTarget.value = q
  showDelete.value = true
}

function confirmDelete() {
  queue.value = queue.value.filter((x) => x.token !== deleteTarget.value.token)
  toast.success(`Token ${deleteTarget.value.token} removed from queue`)
  showDelete.value = false
  deleteTarget.value = null
}

const countBy = (s) => queue.value.filter((q) => q.status === s).length

const metricCards = computed(() => [
  { id: 'waiting', label: 'Waiting', value: countBy('Waiting'), icon: 'bi bi-people', color: 'var(--primary)' },
  { id: 'in-consultation', label: 'In Consultation', value: countBy('In Consultation'), icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'served-today', label: 'Served Today', value: countBy('Served'), icon: 'bi bi-check2-all', color: 'var(--success)' },
  { id: 'avg-wait', label: 'Avg. Wait', value: '12m', icon: 'bi bi-stopwatch', color: 'var(--warning)' },
])

const statusClass = (s) => (s === 'In Consultation' ? 'badge-info' : s === 'Served' ? 'badge-success' : 'badge-warning')

const filteredQueue = computed(() =>
  queue.value.filter((q) => {
    const query = search.value.toLowerCase()
    const matchSearch =
      !query ||
      q.token.toLowerCase().includes(query) ||
      q.patient.toLowerCase().includes(query) ||
      q.dept.toLowerCase().includes(query) ||
      q.doctor.toLowerCase().includes(query)
    const matchStatus = !filter.value || q.status === filter.value
    return matchSearch && matchStatus
  })
)

const hasActiveFilters = computed(() => Boolean(search.value || filter.value))

const resetFilters = () => {
  search.value = ''
  filter.value = ''
}

const ini = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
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
</style>

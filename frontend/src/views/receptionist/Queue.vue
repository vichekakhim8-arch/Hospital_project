<template>
  <div class="page">
    <PageHeader title="Patient Queue" subtitle="Live token management for the waiting area.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="openWalkIn"><i class="bi bi-person-add" aria-hidden="true"></i> Walk-in</button>
        <button class="btn btn-primary" type="button" @click="onCallNext" :disabled="!hasWaiting"><i class="bi bi-volume-up" aria-hidden="true"></i> Call Next</button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="receptionist-queue-card-order" />

    <div class="now-serving card" v-if="current">
      <div class="ns-label">Now serving</div>
      <div class="ns-token">{{ token(current.queue_number, current.id) }}</div>
      <div class="ns-info"><div class="ns-name">{{ current.patient?.name || '—' }}</div><div class="ns-sub">{{ current.doctor?.name || '—' }} · {{ current.notes || 'No notes' }}</div></div>
      <div class="ns-actions">
        <button class="btn btn-outline btn-sm" type="button" @click="complete(current)"><i class="bi bi-check2" aria-hidden="true"></i> Complete</button>
        <IconButton icon="bi bi-x" label="Remove from queue" tone="danger" @click="openRemove(current)" />
      </div>
    </div>
    <div v-else class="now-serving card empty-ns"><i class="bi bi-emoji-smile" aria-hidden="true"></i><span>No patient in consultation</span></div>

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search queue…" label="Search queue" />
      <select class="form-select" v-model="filter" aria-label="Filter queue">
        <option value="">All</option>
        <option value="waiting">Waiting</option>
        <option value="called">Called</option>
        <option value="in_service">In service</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="q-grid">
      <div v-for="q in filtered" :key="q.id" class="q-card" :class="'q-'+q.status">
        <div class="q-card-top">
          <span class="q-card-token">{{ token(q.queue_number, q.id) }}</span>
          <span class="badge" :class="statusBadge(q.status)">{{ statusLabel(q.status) }}</span>
        </div>
        <div class="q-card-name">{{ q.patient?.name || '—' }}</div>
        <div class="q-card-sub">{{ q.doctor?.name || '—' }}</div>
        <div class="q-card-reason"><i class="bi bi-clipboard-pulse" aria-hidden="true"></i> {{ q.notes || 'No notes' }}</div>
        <div class="q-card-foot">
          <span class="q-wait"><i class="bi bi-clock" aria-hidden="true"></i> {{ waitMinutes(q) }}m waited</span>
          <div class="row-actions">
            <IconButton v-if="q.status==='waiting'" icon="bi bi-play-fill" label="Serve patient" @click="serve(q)" />
            <IconButton icon="bi bi-x" label="Remove from queue" tone="danger" @click="openRemove(q)" />
          </div>
        </div>
      </div>
      <div v-if="!filtered.length" class="empty-wrap">
        <EmptyState icon="bi bi-people" title="Queue is empty" message="No patients in the queue right now." />
      </div>
    </div>

    <AppModal v-model="showWalk" title="Add walk-in">
      <form class="rec-form" @submit.prevent="saveWalk" novalidate>
        <div class="form-group">
          <label class="form-label" for="w-patient">Patient</label>
          <select id="w-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="walk.patient_id">
            <option value="" disabled>Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="w-doctor">Doctor (optional)</label>
          <select id="w-doctor" class="form-control form-select" v-model="walk.doctor_id">
            <option value="">None</option>
            <option v-for="d in doctors" :key="d.id" :value="d.id">{{ d.name }} — {{ d.department?.name || '' }}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="w-reason">Reason</label>
          <input id="w-reason" class="form-control" v-model="walk.notes" placeholder="e.g. Fever" />
        </div>
      </form>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="showWalk = false" :disabled="saving">Cancel</button>
        <button class="btn btn-primary" type="button" @click="saveWalk" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Add to queue
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showRemove"
      title="Remove from queue?"
      :message="`Remove ${removeTarget?.patient?.name || 'this patient'} from the queue? This cannot be undone.`"
      confirm-text="Remove"
      @confirm="confirmRemove"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { receptionistService } from '../../services/receptionistService'
import { appointmentService } from '../../services/appointmentService'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()

const search = ref('')
const filter = ref('')
const showWalk = ref(false)
const showRemove = ref(false)
const removeTarget = ref(null)
const saving = ref(false)
const errors = ref({})
const walk = ref({ patient_id: '', doctor_id: '', notes: '' })

const queue = ref([])
const patients = ref([])
const doctors = ref([])
const next = ref(null)

const activeQueue = computed(() => queue.value.filter((q) => q.status !== 'completed' && q.status !== 'cancelled'))
const waitingCount = computed(() => activeQueue.value.filter((q) => q.status === 'waiting').length)
const calledCount = computed(() => activeQueue.value.filter((q) => q.status === 'called').length)
const inConsult = computed(() => activeQueue.value.filter((q) => q.status === 'in_service').length)
const hasWaiting = computed(() => waitingCount.value > 0 || calledCount.value > 0)
const current = computed(() => queue.value.find((q) => q.status === 'in_service') || null)
const avgWait = computed(() => {
  const w = activeQueue.value.filter((q) => q.status === 'waiting')
  return w.length ? Math.round(w.reduce((s, q) => s + waitMinutes(q), 0) / w.length) : 0
})

const metricCards = computed(() => [
  { id: 'in-queue', label: 'In queue', value: activeQueue.value.length, icon: 'bi bi-ticket-detailed', color: 'var(--primary)' },
  { id: 'waiting', label: 'Waiting', value: waitingCount.value, icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'called', label: 'Called', value: calledCount.value, icon: 'bi bi-volume-up', color: 'var(--info)' },
  { id: 'in-service', label: 'In service', value: inConsult.value, icon: 'bi bi-person-video3', color: 'var(--purple)' },
])

const filtered = computed(() =>
  activeQueue.value.filter(
    (q) =>
      (!search.value || (q.patient?.name + ' ' + (q.notes || '')).toLowerCase().includes(search.value.toLowerCase())) &&
      (!filter.value || q.status === filter.value)
  )
)

const hasActiveFilters = computed(() => Boolean(search.value || filter.value))

const resetFilters = () => {
  search.value = ''
  filter.value = ''
}

const load = async () => {
  try {
    const res = await receptionistService.getQueues({ per_page: 100 })
    queue.value = res?.data?.data ?? []
  } catch (error) {
    toast.error(error.message)
  }
}

const waitMinutes = (q) => {
  const d = new Date(q.created_at)
  if (isNaN(d)) return 0
  return Math.max(0, Math.round((Date.now() - d.getTime()) / 60000))
}

const token = (num, id) => (num ? `#${String(num).split('-').pop()}` : `#${id}`)

const statusLabel = (s) =>
  ({ waiting: 'Waiting', called: 'Called', in_service: 'In Service', completed: 'Completed', cancelled: 'Cancelled' }[s] || s || '—')
const statusBadge = (s) =>
  ({ waiting: 'badge-warning', called: 'badge-info', in_service: 'badge-purple', completed: 'badge-success', cancelled: 'badge-danger' }[s] || 'badge-muted')

function openWalkIn() {
  walk.value = { patient_id: '', doctor_id: '', notes: '' }
  errors.value = {}
  showWalk.value = true
}

async function saveWalk() {
  if (saving.value) return
  if (!walk.value.patient_id) {
    errors.value = { patient_id: 'Select a patient' }
    return
  }
  errors.value = {}
  saving.value = true
  try {
    await receptionistService.createQueue({
      patient_id: walk.value.patient_id,
      doctor_id: walk.value.doctor_id || undefined,
      notes: walk.value.notes || undefined,
    })
    toast.success('Walk-in added to queue')
    showWalk.value = false
    await load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

async function onCallNext() {
  try {
    const res = await receptionistService.getNext()
    const item = res?.data ?? null
    if (!item) {
      toast.info('No patients waiting in the queue')
      return
    }
    await receptionistService.updateQueueStatus(item.id, 'called')
    toast.info(`Calling ${token(item.queue_number, item.id)} — ${item.patient?.name}`)
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

async function serve(q) {
  try {
    await receptionistService.updateQueueStatus(q.id, 'in_service')
    toast.info(`${q.patient?.name} moved to consultation`)
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

async function complete(q) {
  try {
    await receptionistService.updateQueueStatus(q.id, 'completed')
    toast.success(`${q.patient?.name} completed and removed from queue`)
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

function openRemove(q) {
  removeTarget.value = q
  showRemove.value = true
}

async function confirmRemove() {
  try {
    await receptionistService.updateQueueStatus(removeTarget.value.id, 'cancelled')
    toast.info(`${removeTarget.value.patient?.name} removed from queue`)
    showRemove.value = false
    removeTarget.value = null
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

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
})
</script>

<style scoped>
.now-serving { display: flex; align-items: center; gap: 1rem; padding: 1.25rem 1.5rem; margin-bottom: 1.25rem; border-left: 4px solid var(--primary); }
.ns-label { font-size: 0.7rem; text-transform: uppercase; letter-spacing: 0.6px; color: var(--text-muted); font-weight: 700; }
.ns-token { font-size: 2rem; font-weight: 800; color: var(--primary); line-height: 1; min-width: 70px; }
.ns-info { flex: 1; }
.ns-name { font-size: 1.15rem; font-weight: 700; color: var(--text-strong); }
.ns-sub { font-size: 0.85rem; color: var(--text-muted); }
.ns-actions { display: flex; gap: 0.4rem; }
.empty-ns { justify-content: center; color: var(--text-muted); gap: 0.5rem; border-left-color: var(--success); }
.empty-ns i { font-size: 1.3rem; }

.q-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 1rem; }
.q-card { background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius); padding: 1rem 1.1rem; box-shadow: var(--shadow-sm); transition: all var(--transition); border-left: 4px solid var(--gray-300); }
.q-card.q-waiting { border-left-color: var(--warning); }
.q-card.q-called { border-left-color: var(--info); }
.q-card.q-in_service { border-left-color: var(--purple); box-shadow: 0 0 0 1px var(--purple-soft), var(--shadow-sm); }
.q-card-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.6rem; }
.q-card-token { font-weight: 800; color: var(--text-strong); font-size: 1.05rem; }
.q-card-name { font-weight: 700; color: var(--text-strong); font-size: 0.95rem; }
.q-card-sub { font-size: 0.78rem; color: var(--text-muted); margin-bottom: 0.4rem; }
.q-card-reason { font-size: 0.8rem; color: var(--text); background: var(--surface-2); border-radius: 8px; padding: 0.35rem 0.6rem; margin-bottom: 0.7rem; }
.q-card-reason i { margin-right: 0.35rem; color: var(--gray-400); }
.q-card-foot { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.q-wait { font-size: 0.75rem; color: var(--text-muted); }
.q-wait i { margin-right: 0.25rem; }

.empty-wrap { grid-column: 1 / -1; }

.rec-form .form-group { margin-bottom: 0.9rem; }
</style>
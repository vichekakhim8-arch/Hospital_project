<template>
  <div class="page">
    <PageHeader title="Patient Queue" subtitle="Live token management for the waiting area.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="addWalkIn"><i class="bi bi-person-add" aria-hidden="true"></i> Walk-in</button>
        <button class="btn btn-primary" type="button" @click="onCallNext" :disabled="!hasWaiting"><i class="bi bi-volume-up" aria-hidden="true"></i> Call Next</button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="4" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchQueue" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="receptionist-queue-card-order" />

      <div class="now-serving card" v-if="current">
        <div class="ns-label">Now serving</div>
        <div class="ns-token">#{{ qtoken(current) }}</div>
        <div class="ns-info"><div class="ns-name">{{ nameOf(current.patient) }}</div><div class="ns-sub">{{ nameOf(current.doctor) }} · {{ current.reason ?? current.purpose ?? '—' }}</div></div>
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
          <option value="in-consultation">In consultation</option>
        </select>
        <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
          <i class="bi bi-x-circle" aria-hidden="true"></i>
          Clear Filters
        </button>
      </div>

      <div class="q-grid">
        <div v-for="q in filtered" :key="q.id" class="q-card" :class="'q-' + (q.status || 'waiting')">
          <div class="q-card-top">
            <span class="q-card-token">#{{ qtoken(q) }}</span>
            <span class="badge" :class="statusBadge(q.status)">{{ statusLabel(q.status) }}</span>
          </div>
          <div class="q-card-name">{{ nameOf(q.patient) }}</div>
          <div class="q-card-sub">{{ nameOf(q.doctor) }}</div>
          <div class="q-card-reason"><i class="bi bi-clipboard-pulse" aria-hidden="true"></i> {{ q.reason ?? q.purpose ?? '—' }}</div>
          <div class="q-card-foot">
            <span class="q-wait"><i class="bi bi-clock" aria-hidden="true"></i> {{ qwaited(q) }} waited</span>
            <div class="row-actions">
              <IconButton v-if="statusKey(q.status)==='waiting'" icon="bi bi-play-fill" label="Serve patient" @click="serve(q)" />
              <IconButton icon="bi bi-x" label="Remove from queue" tone="danger" @click="openRemove(q)" />
            </div>
          </div>
        </div>
        <div v-if="!filtered.length" class="empty-wrap">
          <EmptyState icon="bi bi-people" title="Queue is empty" message="No patients in the queue right now." />
        </div>
      </div>
    </template>

    <AppModal v-model="showWalk" title="Add walk-in">
      <div v-if="errors.form" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        {{ errors.form }}
      </div>
      <form class="rec-form" @submit.prevent="saveWalk" novalidate>
        <div class="form-group">
          <label class="form-label" for="w-patient">Patient name</label>
          <input id="w-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="walk.patient" placeholder="e.g. John Doe" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="w-doctor">Doctor</label>
          <select id="w-doctor" class="form-control form-select" v-model="walk.doctor"><option v-for="d in doctors" :key="d.id" :value="nameOf(d.name)">{{ nameOf(d.name) }}</option></select>
        </div>
        <div class="form-group">
          <label class="form-label" for="w-reason">Reason</label>
          <input id="w-reason" class="form-control" v-model="walk.reason" placeholder="e.g. Fever" />
        </div>
      </form>
      <template #footer>
        <button class="btn btn-ghost" type="button" @click="showWalk = false">Cancel</button>
        <button class="btn btn-primary" type="button" @click="saveWalk"><i class="bi bi-check2" aria-hidden="true"></i> Add to queue</button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showRemove"
      title="Remove from queue?"
      :message="`Remove ${nameOf(removeTarget?.patient) || 'this patient'} from the queue? This cannot be undone.`"
      confirm-text="Remove"
      @confirm="confirmRemove"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import { mapServerErrors } from '../../utils/validators.js'
import { getQueue, createQueueEntry, updateQueueEntry, deleteQueueEntry, callNext } from '../../services/queueService'
import { getDoctors } from '../../services/doctorService'

const toast = useToast()

const search = ref('')
const filter = ref('')
const showWalk = ref(false)
const showRemove = ref(false)
const removeTarget = ref(null)
const errors = ref({})
const walk = ref({ patient: '', doctor: '', reason: '' })

const loading = ref(false)
const error = ref('')

const queue = ref([])
const doctors = ref([])

const statusKey = (s) => String(s || '').trim().toLowerCase()

const statusLabel = (s) =>
  ({ waiting: 'Waiting', 'in-consultation': 'In consultation', served: 'Served', completed: 'Completed', cancelled: 'Cancelled' }[statusKey(s)] || s || '—')

const statusBadge = (s) =>
  ({ waiting: 'badge-warning', 'in-consultation': 'badge-purple', served: 'badge-success', completed: 'badge-success', cancelled: 'badge-danger' }[statusKey(s)] || 'badge-muted')

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

const nameOf = (v) => {
  if (v && typeof v === 'object') return v.name ?? v.full_name ?? ''
  return v ?? ''
}

async function fetchQueue() {
  loading.value = true
  error.value = ''
  try {
    queue.value = toList(await getQueue())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function fetchDoctors() {
  try {
    doctors.value = toList(await getDoctors())
  } catch {
    doctors.value = []
  }
}

const waitingCount = computed(() => queue.value.filter((q) => statusKey(q.status) === 'waiting').length)
const inConsult = computed(() => queue.value.filter((q) => statusKey(q.status) === 'in-consultation').length)
const hasWaiting = computed(() => waitingCount.value > 0)
const current = computed(() => queue.value.find((q) => statusKey(q.status) === 'in-consultation') || null)
const avgWait = computed(() => {
  const w = queue.value.filter((q) => statusKey(q.status) === 'waiting')
  const waited = w.map((q) => Number(q.waited ?? q.wait_minutes ?? q.wait_time ?? 0))
  return w.length ? Math.round(waited.reduce((s, x) => s + x, 0) / w.length) : 0
})

const metricCards = computed(() => [
  { id: 'in-queue', label: 'In queue', value: queue.value.length, icon: 'bi bi-ticket-detailed', color: 'var(--primary)' },
  { id: 'waiting', label: 'Waiting', value: waitingCount.value, icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'in-consult', label: 'In consult', value: inConsult.value, icon: 'bi bi-person-video3', color: 'var(--purple)' },
  { id: 'avg-wait', label: 'Avg wait', value: `${avgWait.value}m`, icon: 'bi bi-check2-circle', color: 'var(--success)' },
])

const filtered = computed(() =>
  queue.value.filter((q) => {
    const s = search.value.toLowerCase()
    const patient = nameOf(q.patient).toLowerCase()
    const reason = String(q.reason ?? q.purpose ?? '').toLowerCase()
    return (!s || patient.includes(s) || reason.includes(s)) && (!filter.value || statusKey(q.status) === filter.value)
  })
)

const hasActiveFilters = computed(() => Boolean(search.value || filter.value))

const resetFilters = () => {
  search.value = ''
  filter.value = ''
}

const qtoken = (q) => q.token ?? q.ticket_number ?? q.id ?? '—'
const qwaited = (q) => `${q.waited ?? q.wait_minutes ?? q.wait_time ?? 0}m`

function addWalkIn() {
  walk.value = { patient: '', doctor: doctors.value[0]?.name ?? '', reason: '' }
  errors.value = {}
  showWalk.value = true
}

async function saveWalk() {
  if (!walk.value.patient.trim()) {
    errors.value = { patient: 'Patient name is required' }
    return
  }
  errors.value = {}
  try {
    await createQueueEntry({ patient: walk.value.patient, doctor: walk.value.doctor, reason: walk.value.reason })
    toast.success('Walk-in added to queue')
    showWalk.value = false
    await fetchQueue()
  } catch (e) {
    if (e.status === 422 && e.errors) {
      errors.value = mapServerErrors(e.errors)
    } else {
      errors.value = { form: e.message }
      toast.error(e.message)
    }
  }
}

async function onCallNext() {
  try {
    const res = await callNext()
    const called = res?.data ?? res ?? {}
    if (called?.token || called?.ticket_number) {
      toast.info(`Calling #${called.token ?? called.ticket_number} — ${nameOf(called.patient) || 'next patient'}`)
    } else {
      toast.info('Next patient called')
    }
    await fetchQueue()
  } catch (e) {
    toast.error(e.message)
  }
}

async function serve(q) {
  try {
    await updateQueueEntry(q.id, { status: 'served' })
    toast.success(`${nameOf(q.patient)} marked as served`)
    await fetchQueue()
  } catch (e) {
    toast.error(e.message)
  }
}

async function complete(q) {
  try {
    await updateQueueEntry(q.id, { status: 'served' })
    toast.success(`${nameOf(q.patient)} completed`)
    await fetchQueue()
  } catch (e) {
    toast.error(e.message)
  }
}

function openRemove(q) {
  removeTarget.value = q
  showRemove.value = true
}

async function confirmRemove() {
  if (!removeTarget.value) return
  try {
    await deleteQueueEntry(removeTarget.value.id)
    toast.info(`${nameOf(removeTarget.value.patient)} removed from queue`)
    showRemove.value = false
    removeTarget.value = null
    await fetchQueue()
  } catch (e) {
    toast.error(e.message)
  }
}

onMounted(() => {
  fetchQueue()
  fetchDoctors()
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
.q-card.q-in-consultation { border-left-color: var(--purple); box-shadow: 0 0 0 1px var(--purple-soft), var(--shadow-sm); }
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

.alert-danger {
  margin-bottom: 1rem;
}
</style>
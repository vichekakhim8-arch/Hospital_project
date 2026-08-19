<template>
  <div class="page">
    <PageHeader title="Patient Queue" subtitle="Live token management for the waiting area.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="addWalkIn"><i class="bi bi-person-add" aria-hidden="true"></i> Walk-in</button>
        <button class="btn btn-primary" type="button" @click="onCallNext" :disabled="!hasWaiting"><i class="bi bi-volume-up" aria-hidden="true"></i> Call Next</button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="receptionist-queue-card-order" />

    <div class="now-serving card" v-if="current">
      <div class="ns-label">Now serving</div>
      <div class="ns-token">#{{ current.token }}</div>
      <div class="ns-info"><div class="ns-name">{{ current.patient }}</div><div class="ns-sub">{{ current.doctor }} · {{ current.reason }}</div></div>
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
      <div v-for="q in filtered" :key="q.id" class="q-card" :class="'q-'+q.status">
        <div class="q-card-top">
          <span class="q-card-token">#{{ q.token }}</span>
          <span class="badge" :class="statusBadge(q.status)">{{ statusLabel(q.status) }}</span>
        </div>
        <div class="q-card-name">{{ q.patient }}</div>
        <div class="q-card-sub">{{ q.doctor }}</div>
        <div class="q-card-reason"><i class="bi bi-clipboard-pulse" aria-hidden="true"></i> {{ q.reason }}</div>
        <div class="q-card-foot">
          <span class="q-wait"><i class="bi bi-clock" aria-hidden="true"></i> {{ q.waited }}m waited</span>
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
          <label class="form-label" for="w-patient">Patient name</label>
          <input id="w-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="walk.patient" placeholder="e.g. John Doe" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="w-doctor">Doctor</label>
          <select id="w-doctor" class="form-control form-select" v-model="walk.doctor"><option v-for="d in reception.doctors" :key="d.id" :value="d.name">{{ d.name }}</option></select>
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
      :message="`Remove ${removeTarget?.patient || 'this patient'} from the queue? This cannot be undone.`"
      confirm-text="Remove"
      @confirm="confirmRemove"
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
import { reception, statusBadge, statusLabel, addToQueue, callNext } from './data.js'

const toast = useToast()

const search = ref('')
const filter = ref('')
const showWalk = ref(false)
const showRemove = ref(false)
const removeTarget = ref(null)
const errors = ref({})
const walk = ref({ patient: '', doctor: '', reason: '' })

const waitingCount = computed(() => reception.queue.filter((q) => q.status === 'waiting').length)
const inConsult = computed(() => reception.queue.filter((q) => q.status === 'in-consultation').length)
const hasWaiting = computed(() => waitingCount.value > 0)
const current = computed(() => reception.queue.find((q) => q.status === 'in-consultation') || null)
const avgWait = computed(() => {
  const w = reception.queue.filter((q) => q.status === 'waiting')
  return w.length ? Math.round(w.reduce((s, q) => s + q.waited, 0) / w.length) : 0
})

const metricCards = computed(() => [
  { id: 'in-queue', label: 'In queue', value: reception.queue.length, icon: 'bi bi-ticket-detailed', color: 'var(--primary)' },
  { id: 'waiting', label: 'Waiting', value: waitingCount.value, icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'in-consult', label: 'In consult', value: inConsult.value, icon: 'bi bi-person-video3', color: 'var(--purple)' },
  { id: 'avg-wait', label: 'Avg wait', value: `${avgWait.value}m`, icon: 'bi bi-check2-circle', color: 'var(--success)' },
])

const filtered = computed(() =>
  reception.queue.filter(
    (q) =>
      (!search.value || (q.patient + q.reason).toLowerCase().includes(search.value.toLowerCase())) &&
      (!filter.value || q.status === filter.value)
  )
)

const hasActiveFilters = computed(() => Boolean(search.value || filter.value))

const resetFilters = () => {
  search.value = ''
  filter.value = ''
}

function addWalkIn() {
  walk.value = { patient: '', doctor: reception.doctors[0].name, reason: '' }
  errors.value = {}
  showWalk.value = true
}

function saveWalk() {
  if (!walk.value.patient.trim()) {
    errors.value = { patient: 'Patient name is required' }
    return
  }
  errors.value = {}
  addToQueue(walk.value)
  toast.success('Walk-in added to queue')
  showWalk.value = false
}

function onCallNext() {
  const next = callNext()
  if (next) toast.info(`Calling #${next.token} — ${next.patient}`)
}

function serve(q) {
  q.status = 'in-consultation'
  toast.info(`${q.patient} moved to consultation`)
}

function complete(q) {
  reception.queue = reception.queue.filter((x) => x.id !== q.id)
  toast.success(`${q.patient} completed and removed from queue`)
}

function openRemove(q) {
  removeTarget.value = q
  showRemove.value = true
}

function confirmRemove() {
  reception.queue = reception.queue.filter((x) => x.id !== removeTarget.value.id)
  toast.info(`${removeTarget.value.patient} removed from queue`)
  showRemove.value = false
  removeTarget.value = null
}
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
</style>

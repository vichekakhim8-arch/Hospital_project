<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Patient Queue</h1>
        <p class="page-subtitle">Live token management for the waiting area.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline" @click="addWalkIn"><i class="bi bi-person-add"></i> Walk-in</button>
        <button class="btn btn-primary" @click="callNext" :disabled="!hasWaiting"><i class="bi bi-volume-up"></i> Call Next</button>
      </div>
    </div>

    <div class="stat-grid stat-compact">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-ticket-detailed"></i></div><div class="stat-body"><span class="stat-value">{{ reception.queue.length }}</span><span class="stat-label">In queue</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-hourglass-split"></i></div><div class="stat-body"><span class="stat-value">{{ waitingCount }}</span><span class="stat-label">Waiting</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-person-video3"></i></div><div class="stat-body"><span class="stat-value">{{ inConsult }}</span><span class="stat-label">In consult</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-circle"></i></div><div class="stat-body"><span class="stat-value">{{ avgWait }}m</span><span class="stat-label">Avg wait</span></div></div>
    </div>

    <div class="now-serving card" v-if="current">
      <div class="ns-label">Now serving</div>
      <div class="ns-token">#{{ current.token }}</div>
      <div class="ns-info"><div class="ns-name">{{ current.patient }}</div><div class="ns-sub">{{ current.doctor }} · {{ current.reason }}</div></div>
      <div class="ns-actions">
        <button class="btn btn-outline btn-sm" @click="complete(current)"><i class="bi bi-check2"></i> Complete</button>
        <button class="btn btn-ghost btn-sm" @click="removeQ(current)"><i class="bi bi-x"></i></button>
      </div>
    </div>
    <div v-else class="now-serving card empty-ns"><i class="bi bi-emoji-smile"></i><span>No patient in consultation</span></div>

    <div class="toolbar">
      <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" v-model="search" placeholder="Search queue..." /></div>
      <select class="form-select" v-model="filter"><option value="">All</option><option value="waiting">Waiting</option><option value="in-consultation">In consultation</option></select>
    </div>

    <div class="q-grid">
      <div v-for="q in filtered" :key="q.id" class="q-card" :class="'q-'+q.status">
        <div class="q-card-top">
          <span class="q-card-token">#{{ q.token }}</span>
          <span class="badge" :class="statusBadge(q.status)">{{ statusLabel(q.status) }}</span>
        </div>
        <div class="q-card-name">{{ q.patient }}</div>
        <div class="q-card-sub">{{ q.doctor }}</div>
        <div class="q-card-reason"><i class="bi bi-clipboard-pulse"></i> {{ q.reason }}</div>
        <div class="q-card-foot">
          <span class="q-wait"><i class="bi bi-clock"></i> {{ q.waited }}m waited</span>
          <div class="row-actions">
            <button v-if="q.status==='waiting'" class="btn btn-ghost btn-sm" @click="serve(q)"><i class="bi bi-play-fill"></i></button>
            <button class="btn btn-ghost btn-sm" @click="removeQ(q)"><i class="bi bi-x"></i></button>
          </div>
        </div>
      </div>
      <div v-if="!filtered.length" class="empty-state" style="grid-column:1/-1"><i class="bi bi-people"></i><p>Queue is empty</p></div>
    </div>

    <AppModal v-model="showWalk" title="Add walk-in">
      <form class="rec-form" @submit.prevent="saveWalk">
        <div class="form-group"><label class="form-label">Patient name</label><input class="form-control" v-model="walk.patient" required /></div>
        <div class="form-group"><label class="form-label">Doctor</label><select class="form-control form-select" v-model="walk.doctor"><option v-for="d in reception.doctors" :key="d.id" :value="d.name">{{ d.name }}</option></select></div>
        <div class="form-group"><label class="form-label">Reason</label><input class="form-control" v-model="walk.reason" placeholder="e.g. Fever" /></div>
      </form>
      <div class="modal-foot">
        <button class="btn btn-outline" @click="showWalk=false">Cancel</button>
        <button class="btn btn-primary" @click="saveWalk"><i class="bi bi-check2"></i> Add to queue</button>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppModal from '../../components/common/AppModal.vue'
import { reception, statusBadge, statusLabel, addToQueue, callNext } from './data.js'

const search = ref('')
const filter = ref('')
const showWalk = ref(false)
const walk = ref({ patient: '', doctor: '', reason: '' })

const waitingCount = computed(() => reception.queue.filter((q) => q.status === 'waiting').length)
const inConsult = computed(() => reception.queue.filter((q) => q.status === 'in-consultation').length)
const hasWaiting = computed(() => waitingCount.value > 0)
const current = computed(() => reception.queue.find((q) => q.status === 'in-consultation') || null)
const avgWait = computed(() => {
  const w = reception.queue.filter((q) => q.status === 'waiting')
  return w.length ? Math.round(w.reduce((s, q) => s + q.waited, 0) / w.length) : 0
})

const filtered = computed(() =>
  reception.queue.filter(
    (q) =>
      (!search.value || (q.patient + q.reason).toLowerCase().includes(search.value.toLowerCase())) &&
      (!filter.value || q.status === filter.value)
  )
)

function addWalkIn() { walk.value = { patient: '', doctor: reception.doctors[0].name, reason: '' }; showWalk.value = true }
function saveWalk() {
  addToQueue(walk.value)
  showWalk.value = false
}
function serve(q) { q.status = 'in-consultation' }
function complete(q) { reception.queue = reception.queue.filter((x) => x.id !== q.id) }
function removeQ(q) { reception.queue = reception.queue.filter((x) => x.id !== q.id) }
</script>

<style scoped>
.stat-compact .stat-card { padding: 1rem 1.25rem; }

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

.rec-form .form-group { margin-bottom: 0.9rem; }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

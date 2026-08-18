<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Prescriptions</h1>
        <p class="page-subtitle">Review and dispense doctor-issued prescriptions.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="dispenseAll"><i class="bi bi-check2-all"></i> Dispense pending</button>
      </div>
    </div>

    <div class="tabs">
      <button v-for="t in tabs" :key="t.key" class="tab" :class="{active: tab===t.key}" @click="tab=t.key">
        <i :class="t.icon"></i> {{ t.label }} <span class="tab-count">{{ count(t.key) }}</span>
      </button>
    </div>

    <div class="stat-grid stat-compact">
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-hourglass-split"></i></div><div class="stat-body"><span class="stat-value">{{ count('pending') }}</span><span class="stat-label">Pending</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-circle"></i></div><div class="stat-body"><span class="stat-value">{{ count('dispensed') }}</span><span class="stat-label">Dispensed</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--danger)"><i class="bi bi-x-circle"></i></div><div class="stat-body"><span class="stat-value">{{ count('cancelled') }}</span><span class="stat-label">Cancelled</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-cash-coin"></i></div><div class="stat-body"><span class="stat-value">{{ currency(totalDispensed) }}</span><span class="stat-label">Value</span></div></div>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>RX #</th><th>Patient</th><th>Doctor</th><th class="text-right">Items</th><th class="text-right">Total</th><th>Date</th><th>Status</th><th class="text-right">Action</th></tr></thead>
          <tbody>
            <tr v-for="rx in filtered" :key="rx.id">
              <td data-label="RX #"><span class="strong">{{ rx.id }}</span></td>
              <td data-label="Patient">{{ rx.patient }}</td>
              <td data-label="Doctor"><span class="muted">{{ rx.doctor }}</span></td>
              <td data-label="Items" class="text-right">{{ rx.items }}</td>
              <td data-label="Total" class="text-right strong">{{ currency(rx.total) }}</td>
              <td data-label="Date"><span class="muted">{{ rx.date }}</span></td>
              <td data-label="Status"><span class="badge" :class="statusBadge(rx.status)">{{ rx.status }}</span></td>
              <td data-label="Action" class="text-right">
                <div class="row-actions" style="justify-content:flex-end">
                  <button class="btn btn-ghost btn-sm" @click="view(rx)"><i class="bi bi-eye"></i></button>
                  <button v-if="rx.status==='pending'" class="btn btn-primary btn-sm" @click="dispense(rx)"><i class="bi bi-check2"></i> Dispense</button>
                  <button v-if="rx.status==='pending'" class="btn btn-ghost btn-sm" @click="cancel(rx)"><i class="bi bi-x"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="!filtered.length"><td colspan="8"><div class="empty-state"><i class="bi bi-prescription2"></i><p>No prescriptions in this view</p></div></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-model="showView" :title="active?.id || 'Prescription'">
      <div v-if="active" class="rx-detail">
        <div class="rx-row"><span>Patient</span><strong>{{ active.patient }}</strong></div>
        <div class="rx-row"><span>Doctor</span><strong>{{ active.doctor }}</strong></div>
        <div class="rx-row"><span>Date</span><strong>{{ active.date }}</strong></div>
        <div class="rx-row"><span>Items</span><strong>{{ active.items }}</strong></div>
        <div class="rx-row"><span>Total</span><strong>{{ currency(active.total) }}</strong></div>
        <div class="rx-row"><span>Status</span><span class="badge" :class="statusBadge(active.status)">{{ active.status }}</span></div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-outline" @click="showView=false">Close</button>
        <button v-if="active && active.status==='pending'" class="btn btn-primary" @click="dispense(active); showView=false"><i class="bi bi-check2"></i> Dispense</button>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppModal from '../../components/common/AppModal.vue'
import { pharmacy, currency } from './data.js'

const tab = ref('all')
const tabs = [
  { key: 'all', label: 'All', icon: 'bi-collection' },
  { key: 'pending', label: 'Pending', icon: 'bi-hourglass-split' },
  { key: 'dispensed', label: 'Dispensed', icon: 'bi-check2-circle' },
  { key: 'cancelled', label: 'Cancelled', icon: 'bi-x-circle' },
]
const showView = ref(false)
const active = ref(null)

const count = (k) => (k === 'all' ? pharmacy.prescriptions.length : pharmacy.prescriptions.filter((p) => p.status === k).length)
const filtered = computed(() => (tab.value === 'all' ? pharmacy.prescriptions : pharmacy.prescriptions.filter((p) => p.status === tab.value)))
const totalDispensed = computed(() => pharmacy.prescriptions.filter((p) => p.status === 'dispensed').reduce((s, p) => s + p.total, 0))

const statusBadge = (s) => ({ pending: 'badge-warning', dispensed: 'badge-success', cancelled: 'badge-danger' }[s] || 'badge-muted')

function view(rx) { active.value = rx; showView.value = true }
function dispense(rx) { rx.status = 'dispensed' }
function cancel(rx) { rx.status = 'cancelled' }
function dispenseAll() {
  const pending = pharmacy.prescriptions.filter((p) => p.status === 'pending')
  if (!pending.length) return
  if (confirm(`Dispense all ${pending.length} pending prescriptions?`)) pending.forEach((p) => (p.status = 'dispensed'))
}
</script>

<style scoped>
.stat-compact .stat-card { padding: 1rem 1.25rem; }
.tab-count { background: var(--gray-100); color: var(--text-muted); font-size: 0.68rem; padding: 0.1rem 0.45rem; border-radius: 50px; margin-left: 0.2rem; }
.rx-row { display: flex; justify-content: space-between; padding: 0.6rem 0; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
.rx-row:last-child { border-bottom: none; }
.rx-row span { color: var(--text-muted); }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

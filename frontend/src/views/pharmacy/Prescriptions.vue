<template>
  <div class="page">
    <PageHeader title="Prescriptions" subtitle="Review and dispense doctor-issued prescriptions.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="dispenseAll"><i class="bi bi-check2-all" aria-hidden="true"></i> Dispense pending</button>
      </template>
    </PageHeader>

    <div class="tabs">
      <button v-for="t in tabs" :key="t.key" class="tab" :class="{active: tab===t.key}" @click="tab=t.key" type="button">
        <i :class="t.icon" aria-hidden="true"></i> {{ t.label }} <span class="tab-count">{{ count(t.key) }}</span>
      </button>
    </div>

    <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-prescriptions-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search patient, doctor or RX #…" label="Search prescriptions" />
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>RX #</th><th>Patient</th><th>Doctor</th><th class="text-right">Items</th><th class="text-right">Total</th><th>Date</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
          <tbody>
            <tr v-for="rx in paged" :key="rx.id">
              <td data-label="RX #"><span class="strong">{{ rx.id }}</span></td>
              <td data-label="Patient">{{ rx.patient }}</td>
              <td data-label="Doctor"><span class="muted">{{ rx.doctor }}</span></td>
              <td data-label="Items" class="text-right">{{ rx.items }}</td>
              <td data-label="Total" class="text-right strong">{{ currency(rx.total) }}</td>
              <td data-label="Date"><span class="muted">{{ rx.date }}</span></td>
              <td data-label="Status"><span class="badge" :class="statusBadge(rx.status)">{{ rx.status }}</span></td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View prescription" @click="view(rx)" />
                  <button v-if="rx.status==='pending'" class="btn btn-primary btn-sm" type="button" @click="dispense(rx)"><i class="bi bi-check2" aria-hidden="true"></i> Dispense</button>
                  <IconButton v-if="rx.status==='pending'" icon="bi bi-x-lg" label="Cancel prescription" @click="cancel(rx)" />
                </div>
              </td>
            </tr>
            <tr v-if="!paged.length"><td colspan="8"><EmptyState icon="bi bi-prescription2" title="No prescriptions found" message="Try adjusting your search or filters." /></td></tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} prescriptions</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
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
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView=false">Close</button>
        <button v-if="active && active.status==='pending'" type="button" class="btn btn-primary" @click="dispense(active); showView=false"><i class="bi bi-check2" aria-hidden="true"></i> Dispense</button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showConfirm"
      title="Dispense all pending?"
      :message="`This will mark all ${confirmPending} pending prescriptions as dispensed.`"
      confirm-text="Dispense All"
      @confirm="confirmDispenseAll"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { pharmacy, currency } from './data.js'
import { toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const tab = ref('all')
const tabs = [
  { key: 'all', label: 'All', icon: 'bi-collection' },
  { key: 'pending', label: 'Pending', icon: 'bi-hourglass-split' },
  { key: 'dispensed', label: 'Dispensed', icon: 'bi-check2-circle' },
  { key: 'cancelled', label: 'Cancelled', icon: 'bi-x-circle' },
]
const showView = ref(false)
const active = ref(null)
const showConfirm = ref(false)
const confirmPending = ref(0)

const search = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8

const count = (k) => (k === 'all' ? pharmacy.prescriptions.length : pharmacy.prescriptions.filter((p) => p.status === k).length)
const filtered = computed(() => {
  let list = tab.value === 'all' ? pharmacy.prescriptions : pharmacy.prescriptions.filter((p) => p.status === tab.value)
  const q = search.value.trim().toLowerCase()
  if (q) list = list.filter((p) => (p.id + ' ' + p.patient + ' ' + p.doctor).toLowerCase().includes(q))
  if (dateFilter.value) list = list.filter((p) => toDateKey(p.date) === dateFilter.value)
  return list
})
const totalDispensed = computed(() => pharmacy.prescriptions.filter((p) => p.status === 'dispensed').reduce((s, p) => s + p.total, 0))

const metricCards = computed(() => [
  { id: 'pending', label: 'Pending', value: count('pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'dispensed', label: 'Dispensed', value: count('dispensed'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'cancelled', label: 'Cancelled', value: count('cancelled'), icon: 'bi bi-x-circle', color: 'var(--danger)' },
  { id: 'dispensed-value', label: 'Dispensed value', value: currency(totalDispensed.value), icon: 'bi bi-cash-coin', color: 'var(--purple)' },
])

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const paged = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const hasActiveFilters = computed(() => Boolean(search.value || dateFilter.value))
const resetFilters = () => {
  search.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const statusBadge = (s) => ({ pending: 'badge-warning', dispensed: 'badge-success', cancelled: 'badge-danger' }[s] || 'badge-muted')

function view(rx) { active.value = rx; showView.value = true }
function dispense(rx) { rx.status = 'dispensed'; toast.success(`Prescription ${rx.id} dispensed`) }
function cancel(rx) { rx.status = 'cancelled'; toast.info(`Prescription ${rx.id} cancelled`) }
function dispenseAll() {
  const pending = pharmacy.prescriptions.filter((p) => p.status === 'pending')
  if (!pending.length) {
    toast.info('No pending prescriptions to dispense')
    return
  }
  confirmPending.value = pending.length
  showConfirm.value = true
}
function confirmDispenseAll() {
  pharmacy.prescriptions.forEach((p) => { if (p.status === 'pending') p.status = 'dispensed' })
  toast.success(`Dispensed ${confirmPending.value} pending prescriptions`)
  showConfirm.value = false
}
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}
.tab-count { background: var(--gray-100); color: var(--text-muted); font-size: 11px; padding: 0.1rem 0.45rem; border-radius: 50px; margin-left: 0.2rem; }
.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
.rx-row { display: flex; justify-content: space-between; padding: 0.55rem 0; border-bottom: 1px solid var(--border); font-size: 13.5px; }
.rx-row:last-child { border-bottom: none; }
.rx-row span { color: var(--text-muted); }
</style>

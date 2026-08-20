<template>
  <div class="page">
    <PageHeader title="Prescriptions" subtitle="Review and dispense doctor-issued prescriptions." />

    <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-prescriptions-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search patient or doctor…" label="Search prescriptions" @update:model-value="onFilterChange" />
      <select class="form-select" v-model="statusFilter" aria-label="Filter by status" @change="onFilterChange">
        <option value="">All statuses</option>
        <option value="active">Active</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <LoadingState v-if="store.loading" text="Loading prescriptions…" />

    <template v-else>
      <div class="rx-grid">
        <div v-for="rx in store.prescriptions" :key="rx.id" class="rx-card card card-hover">
          <div class="rx-top">
            <div class="rx-head">
              <span class="rx-id">RX #{{ rx.id }}</span>
              <StatusBadge :status="rx.status" />
            </div>
            <div class="rx-meta">
              <div class="rx-person"><i class="bi bi-person" aria-hidden="true"></i><span>Patient</span><strong>{{ rx.patient?.name || '—' }}</strong></div>
              <div class="rx-person"><i class="bi bi-person-badge" aria-hidden="true"></i><span>Doctor</span><strong>{{ rx.doctor?.name || '—' }}</strong></div>
              <div class="rx-person"><i class="bi bi-calendar3" aria-hidden="true"></i><span>Date</span><strong>{{ formatDate(rx.prescription_date) }}</strong></div>
              <div class="rx-person"><i class="bi bi-capsule" aria-hidden="true"></i><span>Items</span><strong>{{ rx.items?.length || 0 }}</strong></div>
            </div>
            <p v-if="rx.notes" class="rx-notes"><i class="bi bi-chat-left-text" aria-hidden="true"></i> {{ rx.notes }}</p>
            <button class="btn btn-ghost btn-sm btn-block" type="button" @click="toggle(rx.id)">
              <i class="bi" :class="expanded.has(rx.id) ? 'bi-chevron-up' : 'bi-chevron-down'" aria-hidden="true"></i>
              {{ expanded.has(rx.id) ? 'Hide items' : 'View items' }}
            </button>
            <div v-if="expanded.has(rx.id)" class="rx-items">
              <div v-for="item in rx.items" :key="item.id" class="rx-item">
                <div class="rx-item-name">{{ item.medicine_name }}</div>
                <div class="rx-item-detail"><span>{{ item.dosage }}</span><span>{{ item.frequency }}</span><span class="badge badge-primary">{{ item.quantity }} qty</span></div>
              </div>
              <EmptyState v-if="!rx.items?.length" icon="bi bi-capsule" title="No items" message="This prescription has no items." />
            </div>
          </div>
        </div>
        <div v-if="!store.prescriptions.length" class="rx-card card"><EmptyState icon="bi bi-prescription2" title="No prescriptions found" message="Try adjusting your search or filters." /></div>
      </div>

      <div class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ store.pagination.total }} prescriptions</span>
        <AppPagination :current-page="store.pagination.current_page" :total-pages="store.pagination.last_page" @change="changePage" />
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import { useMedicalStore } from '../../stores/medicalStore'
import { formatDate } from '../../utils/formatters'

const toast = useToast()
const store = useMedicalStore()

const search = ref('')
const statusFilter = ref('')
const expanded = ref(new Set())

const countByStatus = (s) => store.prescriptions.filter((p) => p.status === s).length

const metricCards = computed(() => [
  { id: 'active', label: 'Active', value: countByStatus('active'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'completed', label: 'Completed', value: countByStatus('completed'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'cancelled', label: 'Cancelled', value: countByStatus('cancelled'), icon: 'bi bi-x-circle', color: 'var(--danger)' },
  { id: 'total', label: 'Total', value: store.pagination.total, icon: 'bi bi-prescription2', color: 'var(--purple)' },
])

const start = computed(() => (store.pagination.total ? (store.pagination.current_page - 1) * store.pagination.per_page + 1 : 0))
const end = computed(() => Math.min(store.pagination.current_page * store.pagination.per_page, store.pagination.total))
const hasActiveFilters = computed(() => Boolean(search.value || statusFilter.value))

const toggle = (id) => {
  const next = new Set(expanded.value)
  if (next.has(id)) next.delete(id)
  else next.add(id)
  expanded.value = next
}

function onFilterChange() {
  fetchList(1)
}

function changePage(page) {
  fetchList(page)
}

async function fetchList(page = 1) {
  try {
    await store.fetchPrescriptions({
      search: search.value || undefined,
      status: statusFilter.value || undefined,
      page,
    })
  } catch (error) {
    toast.error(error.message)
  }
}

function resetFilters() {
  search.value = ''
  statusFilter.value = ''
  fetchList(1)
}

onMounted(async () => {
  try {
    await fetchList(1)
  } catch (error) {
    toast.error(error.message)
  }
})
</script>

<style scoped>
.rx-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 1rem;
}
.rx-card { padding: 1.1rem 1.25rem; }
.rx-top { display: flex; flex-direction: column; gap: 0.6rem; }
.rx-head { display: flex; align-items: center; justify-content: space-between; }
.rx-id { font-weight: 800; color: var(--text-strong); font-size: 14px; }
.rx-meta { display: flex; flex-direction: column; gap: 0.3rem; }
.rx-person { display: grid; grid-template-columns: 20px 70px 1fr; align-items: center; gap: 0.4rem; font-size: 13px; }
.rx-person i { color: var(--gray-400); }
.rx-person span { color: var(--text-muted); font-size: 12px; }
.rx-person strong { color: var(--text-strong); }
.rx-notes { font-size: 12.5px; color: var(--text-muted); background: var(--surface-2); padding: 0.5rem 0.65rem; border-radius: 8px; margin: 0; }
.rx-items { border-top: 1px dashed var(--border); padding-top: 0.7rem; display: flex; flex-direction: column; gap: 0.5rem; }
.rx-item { padding: 0.55rem 0.65rem; background: var(--surface-2); border-radius: 8px; }
.rx-item-name { font-weight: 600; font-size: 13px; margin-bottom: 0.25rem; }
.rx-item-detail { display: flex; align-items: center; gap: 0.5rem; font-size: 12px; color: var(--text-muted); flex-wrap: wrap; }
.btn-block { width: 100%; }
.table-footer { border-top: 1px solid var(--border); padding-top: 0.85rem; padding-bottom: 0.85rem; }
</style>
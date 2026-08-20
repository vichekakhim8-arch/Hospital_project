<template>
  <div class="page">
    <PageHeader :title="t('pharmacy.prescriptions.title')" :subtitle="t('pharmacy.prescriptions.subtitle')">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="dispenseAll"><i class="bi bi-check2-all" aria-hidden="true"></i> {{ t('pharmacy.prescriptions.dispensePending') }}</button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <div class="tabs">
        <button v-for="tb in tabs" :key="tb.key" class="tab" :class="{active: tab===tb.key}" @click="tab=tb.key" type="button">
          <i :class="tb.icon" aria-hidden="true"></i> {{ tabLabel(tb.key) }} <span class="tab-count">{{ count(tb.key) }}</span>
        </button>
      </div>

      <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-prescriptions-card-order" />

      <div class="toolbar">
        <SearchInput v-model="search" :placeholder="t('pharmacy.prescriptions.searchPlaceholder')" :label="t('pharmacy.prescriptions.searchLabel')" />
        <DateFilter v-model="dateFilter" />
        <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
          <i class="bi bi-x-circle" aria-hidden="true"></i>
          {{ t('pharmacy.prescriptions.clearFilters') }}
        </button>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>{{ t('pharmacy.prescriptions.rx') }}</th><th>{{ t('pharmacy.prescriptions.patient') }}</th><th>{{ t('pharmacy.prescriptions.doctor') }}</th><th class="text-right">{{ t('pharmacy.prescriptions.items') }}</th><th class="text-right">{{ t('pharmacy.prescriptions.total') }}</th><th>{{ t('pharmacy.prescriptions.date') }}</th><th>{{ t('pharmacy.prescriptions.status') }}</th><th class="text-right">{{ t('pharmacy.prescriptions.actions') }}</th></tr></thead>
            <tbody>
              <tr v-for="rx in paged" :key="rx.id">
                <td :data-label="t('pharmacy.prescriptions.rx')"><span class="strong">{{ rx.id }}</span></td>
                <td :data-label="t('pharmacy.prescriptions.patient')">{{ rx.patient }}</td>
                <td :data-label="t('pharmacy.prescriptions.doctor')"><span class="muted">{{ rx.doctor }}</span></td>
                <td :data-label="t('pharmacy.prescriptions.items')" class="text-right">{{ rx.items ?? rx.item_count ?? '—' }}</td>
                <td :data-label="t('pharmacy.prescriptions.total')" class="text-right strong">{{ formatCurrency(rx.total ?? rx.amount) }}</td>
                <td :data-label="t('pharmacy.prescriptions.date')"><span class="muted">{{ formatDate(rx.date) }}</span></td>
                <td :data-label="t('pharmacy.prescriptions.status')"><StatusBadge :status="statusKey(rx.status)" /></td>
                <td :data-label="t('pharmacy.prescriptions.actions')">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" :label="t('pharmacy.prescriptions.viewPrescription')" @click="view(rx)" />
                    <button v-if="rx.status==='pending'" class="btn btn-primary btn-sm" type="button" @click="dispense(rx)"><i class="bi bi-check2" aria-hidden="true"></i> {{ t('pharmacy.prescriptions.dispense') }}</button>
                    <IconButton v-if="rx.status==='pending'" icon="bi bi-x-lg" :label="t('pharmacy.prescriptions.cancelPrescription')" @click="cancel(rx)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!paged.length"><td colspan="8"><EmptyState icon="bi bi-prescription2" :title="t('pharmacy.prescriptions.noPrescriptions')" :message="t('pharmacy.prescriptions.noPrescriptionsMessage')" /></td></tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">{{ t('pharmacy.prescriptions.showing', { start, end, total: filtered.length }) }}</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </div>
    </template>

    <AppModal v-model="showView" :title="active?.id || t('pharmacy.prescriptions.prescription')">
      <div v-if="active" class="rx-detail">
        <div class="rx-row"><span>{{ t('pharmacy.prescriptions.patient') }}</span><strong>{{ active.patient }}</strong></div>
        <div class="rx-row"><span>{{ t('pharmacy.prescriptions.doctor') }}</span><strong>{{ active.doctor }}</strong></div>
        <div class="rx-row"><span>{{ t('pharmacy.prescriptions.date') }}</span><strong>{{ formatDate(active.date) }}</strong></div>
        <div class="rx-row"><span>{{ t('pharmacy.prescriptions.items') }}</span><strong>{{ active.items ?? active.item_count ?? '—' }}</strong></div>
        <div class="rx-row"><span>{{ t('pharmacy.prescriptions.total') }}</span><strong>{{ formatCurrency(active.total ?? active.amount) }}</strong></div>
        <div class="rx-row"><span>{{ t('pharmacy.prescriptions.status') }}</span><StatusBadge :status="statusKey(active.status)" /></div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView=false">{{ t('pharmacy.prescriptions.close') }}</button>
        <button v-if="active && active.status==='pending'" type="button" class="btn btn-primary" @click="dispense(active); showView=false"><i class="bi bi-check2" aria-hidden="true"></i> {{ t('pharmacy.prescriptions.dispense') }}</button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showConfirm"
      :title="t('pharmacy.prescriptions.dispenseAllTitle')"
      :message="t('pharmacy.prescriptions.dispenseAllMessage', { count: confirmPending })"
      :confirm-text="t('pharmacy.prescriptions.dispenseAllConfirm')"
      :loading="saving"
      @confirm="confirmDispenseAll"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import IconButton from '../../components/common/IconButton.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getPrescriptions, dispensePrescription } from '../../services/pharmacyService'
import { formatCurrency, formatDate, toNumber, toDateKey } from '../../utils/formatters.js'

const { t } = useI18n()
const toast = useToast()

const tab = ref('all')
const tabs = [
  { key: 'all', icon: 'bi-collection' },
  { key: 'pending', icon: 'bi-hourglass-split' },
  { key: 'dispensed', icon: 'bi-check2-circle' },
  { key: 'cancelled', icon: 'bi-x-circle' },
]
const tabLabel = (k) =>
  ({ all: t('pharmacy.prescriptions.tabAll'), pending: t('pharmacy.prescriptions.tabPending'), dispensed: t('pharmacy.prescriptions.tabDispensed'), cancelled: t('pharmacy.prescriptions.tabCancelled') }[k] || k)
const statusKey = (s) => String(s || '').toLowerCase()
const showView = ref(false)
const active = ref(null)
const showConfirm = ref(false)
const confirmPending = ref(0)

const search = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const saving = ref(false)

const loading = ref(false)
const error = ref('')
const prescriptions = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    prescriptions.value = toList(await getPrescriptions())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const count = (k) => (k === 'all' ? prescriptions.value.length : prescriptions.value.filter((p) => String(p.status).toLowerCase() === k).length)
const filtered = computed(() => {
  let list = tab.value === 'all' ? prescriptions.value : prescriptions.value.filter((p) => String(p.status).toLowerCase() === tab.value)
  const q = search.value.trim().toLowerCase()
  if (q) list = list.filter((p) => `${p.id} ${p.patient} ${p.doctor}`.toLowerCase().includes(q))
  if (dateFilter.value) list = list.filter((p) => toDateKey(p.date) === dateFilter.value)
  return list
})
const totalDispensed = computed(() => prescriptions.value.filter((p) => String(p.status).toLowerCase() === 'dispensed').reduce((sum, p) => sum + toNumber(p.total ?? p.amount), 0))

const metricCards = computed(() => [
  { id: 'pending', label: t('pharmacy.prescriptions.pendingLabel'), value: count('pending'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'dispensed', label: t('pharmacy.prescriptions.dispensedLabel'), value: count('dispensed'), icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'cancelled', label: t('pharmacy.prescriptions.cancelledLabel'), value: count('cancelled'), icon: 'bi bi-x-circle', color: 'var(--danger)' },
  { id: 'dispensed-value', label: t('pharmacy.prescriptions.dispensedValue'), value: prescriptions.value.length ? formatCurrency(totalDispensed.value) : '—', icon: 'bi bi-cash-coin', color: 'var(--teal)' },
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

function view(rx) { active.value = rx; showView.value = true }

async function setStatus(rx, status) {
  if (saving.value) return
  saving.value = true
  try {
    await dispensePrescription(rx.id, { status })
    if (status === 'dispensed') toast.success(t('pharmacy.prescriptions.dispensedToast', { id: rx.id }))
    else toast.info(t('pharmacy.prescriptions.cancelledToast', { id: rx.id }))
    if (active.value && active.value.id === rx.id) active.value = { ...active.value, status }
    await fetchAll()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

function dispense(rx) { setStatus(rx, 'dispensed') }
function cancel(rx) { setStatus(rx, 'cancelled') }

function dispenseAll() {
  const pending = prescriptions.value.filter((p) => String(p.status).toLowerCase() === 'pending')
  if (!pending.length) {
    toast.info(t('pharmacy.prescriptions.noPending'))
    return
  }
  confirmPending.value = pending.length
  showConfirm.value = true
}

async function confirmDispenseAll() {
  if (saving.value) return
  saving.value = true
  try {
    const pending = prescriptions.value.filter((p) => String(p.status).toLowerCase() === 'pending')
    for (const p of pending) {
      await dispensePrescription(p.id, { status: 'dispensed' })
    }
    toast.success(t('pharmacy.prescriptions.dispensedAllToast', { count: confirmPending.value }))
    showConfirm.value = false
    await fetchAll()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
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
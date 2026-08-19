<template>
  <div class="page">
    <PageHeader title="Sales" subtitle="Track every transaction processed at the pharmacy.">
      <template #actions>
        <router-link to="/pharmacy/pos" class="btn btn-primary"><i class="bi bi-plus-circle" aria-hidden="true"></i> New Sale</router-link>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-sales-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search invoice or customer…" label="Search sales" />
      <select class="form-select" v-model="methodFilter" aria-label="Filter by method" @change="currentPage = 1">
        <option value="">All methods</option>
        <option>Card</option>
        <option>Cash</option>
        <option>Mobile</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Invoice</th><th>Customer</th><th class="text-right">Items</th><th>Method</th><th class="text-right">Total</th><th>Date</th><th class="text-right">Actions</th></tr></thead>
          <tbody>
            <tr v-for="s in paged" :key="s.id">
              <td data-label="Invoice"><span class="strong">{{ s.invoice }}</span></td>
              <td data-label="Customer">{{ s.customer }}</td>
              <td data-label="Items" class="text-right">{{ s.items }}</td>
              <td data-label="Method"><span class="badge" :class="methodBadge(s.method)">{{ s.method }}</span></td>
              <td data-label="Total" class="text-right strong">{{ currency(s.total) }}</td>
              <td data-label="Date"><span class="muted">{{ s.date }}</span></td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View sale" @click="view(s)" />
                  <IconButton icon="bi bi-arrow-counterclockwise" label="Refund sale" tone="danger" @click="refund(s)" />
                </div>
              </td>
            </tr>
            <tr v-if="!paged.length"><td colspan="7"><EmptyState icon="bi bi-receipt" title="No sales found" message="Try adjusting your search or filters." /></td></tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} sales</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showView" :title="active?.invoice || 'Sale'">
      <div v-if="active" class="sale-detail">
        <div class="rx-row"><span>Invoice</span><strong>{{ active.invoice }}</strong></div>
        <div class="rx-row"><span>Customer</span><strong>{{ active.customer }}</strong></div>
        <div class="rx-row"><span>Method</span><strong>{{ active.method }}</strong></div>
        <div class="rx-row"><span>Cashier</span><strong>{{ active.cashier }}</strong></div>
        <div class="rx-row"><span>Date</span><strong>{{ active.date }}</strong></div>
        <div class="rx-row"><span>Items</span><strong>{{ active.items }}</strong></div>
        <div class="rx-row"><span>Total</span><strong>{{ currency(active.total) }}</strong></div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView=false">Close</button>
        <button type="button" class="btn btn-primary" @click="printView"><i class="bi bi-printer" aria-hidden="true"></i> Print</button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Refund sale?"
      :message="`This will remove sale ${deleteTarget?.invoice || ''} (${deleteTarget?.customer || ''}) from the record. This action cannot be undone.`"
      confirm-text="Refund"
      @confirm="confirmRefund"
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

const search = ref('')
const methodFilter = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const showView = ref(false)
const active = ref(null)
const showDelete = ref(false)
const deleteTarget = ref(null)

const totalRevenue = computed(() => pharmacy.sales.reduce((s, x) => s + x.total, 0))
const cardRevenue = computed(() => pharmacy.sales.filter((x) => x.method === 'Card').reduce((s, x) => s + x.total, 0))
const avgTicket = computed(() => (pharmacy.sales.length ? currency(totalRevenue.value / pharmacy.sales.length) : currency(0)))

const metricCards = computed(() => [
  { id: 'transactions', label: 'Transactions', value: pharmacy.sales.length, icon: 'bi bi-receipt', color: 'var(--primary)' },
  { id: 'revenue', label: 'Revenue', value: currency(totalRevenue.value), icon: 'bi bi-cash-coin', color: 'var(--success)' },
  { id: 'card', label: 'Card', value: currency(cardRevenue.value), icon: 'bi bi-credit-card-2-front', color: 'var(--info)' },
  { id: 'avg-ticket', label: 'Avg ticket', value: avgTicket.value, icon: 'bi bi-people', color: 'var(--purple)' },
])

const filtered = computed(() =>
  pharmacy.sales.filter(
    (s) =>
      (!search.value || (s.invoice + s.customer).toLowerCase().includes(search.value.toLowerCase())) &&
      (!methodFilter.value || s.method === methodFilter.value) &&
      (!dateFilter.value || toDateKey(s.date) === dateFilter.value)
  )
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const paged = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const hasActiveFilters = computed(() => Boolean(search.value || methodFilter.value || dateFilter.value))
const resetFilters = () => {
  search.value = ''
  methodFilter.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const methodBadge = (m) => ({ Cash: 'badge-success', Card: 'badge-info', Mobile: 'badge-purple' }[m] || 'badge-muted')
function view(s) { active.value = s; showView.value = true }
function printView() { window.print() }
function refund(s) {
  deleteTarget.value = s
  showDelete.value = true
}
function confirmRefund() {
  pharmacy.sales = pharmacy.sales.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Sale ${deleteTarget.value.invoice} refunded`)
  showDelete.value = false
  deleteTarget.value = null
}
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}
.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
.rx-row { display: flex; justify-content: space-between; padding: 0.55rem 0; border-bottom: 1px solid var(--border); font-size: 13.5px; }
.rx-row:last-child { border-bottom: none; }
.rx-row span { color: var(--text-muted); }
</style>

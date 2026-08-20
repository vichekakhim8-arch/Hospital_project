<template>
  <div class="page">
    <PageHeader title="Sales" subtitle="Track every transaction processed at the pharmacy.">
      <template #actions>
        <router-link to="/pharmacy/pos" class="btn btn-primary"><i class="bi bi-plus-circle" aria-hidden="true"></i> New Sale</router-link>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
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
                <td data-label="Invoice"><span class="strong">{{ saleInvoice(s) }}</span></td>
                <td data-label="Customer">{{ s.customer }}</td>
                <td data-label="Items" class="text-right">{{ s.items ?? s.item_count ?? '—' }}</td>
                <td data-label="Method"><span class="badge" :class="methodBadge(s.method)">{{ s.method }}</span></td>
                <td data-label="Total" class="text-right strong">{{ formatCurrency(s.total ?? s.amount) }}</td>
                <td data-label="Date"><span class="muted">{{ formatDateTime(s.date) }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View sale" @click="view(s)" />
                    <IconButton icon="bi bi-printer" label="Print sale" @click="printView" />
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
    </template>

    <AppModal v-model="showView" :title="active?.invoice || 'Sale'">
      <div v-if="active" class="sale-detail">
        <div class="rx-row"><span>Invoice</span><strong>{{ saleInvoice(active) }}</strong></div>
        <div class="rx-row"><span>Customer</span><strong>{{ active.customer }}</strong></div>
        <div class="rx-row"><span>Method</span><strong>{{ active.method }}</strong></div>
        <div class="rx-row"><span>Cashier</span><strong>{{ active.cashier || '—' }}</strong></div>
        <div class="rx-row"><span>Date</span><strong>{{ formatDateTime(active.date) }}</strong></div>
        <div class="rx-row"><span>Items</span><strong>{{ active.items ?? active.item_count ?? '—' }}</strong></div>
        <div class="rx-row"><span>Total</span><strong>{{ formatCurrency(active.total ?? active.amount) }}</strong></div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView=false">Close</button>
        <button type="button" class="btn btn-primary" @click="printView"><i class="bi bi-printer" aria-hidden="true"></i> Print</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import AppModal from '../../components/common/AppModal.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getSales } from '../../services/pharmacyService'
import { formatCurrency, formatDateTime, toNumber, toDateKey } from '../../utils/formatters.js'

const search = ref('')
const methodFilter = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const showView = ref(false)
const active = ref(null)

const loading = ref(false)
const error = ref('')
const sales = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    sales.value = toList(await getSales())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const saleInvoice = (s) => s.invoice ?? s.invoice_number ?? s.reference ?? `#${s.id}`

const totalRevenue = computed(() => sales.value.reduce((sum, x) => sum + toNumber(x.total ?? x.amount), 0))
const cardRevenue = computed(() => sales.value.filter((x) => String(x.method).toLowerCase() === 'card').reduce((sum, x) => sum + toNumber(x.total ?? x.amount), 0))
const avgTicket = computed(() => (sales.value.length ? formatCurrency(totalRevenue.value / sales.value.length) : '—'))

const metricCards = computed(() => [
  { id: 'transactions', label: 'Transactions', value: sales.value.length, icon: 'bi bi-receipt', color: 'var(--primary)' },
  { id: 'revenue', label: 'Revenue', value: sales.value.length ? formatCurrency(totalRevenue.value) : '—', icon: 'bi bi-cash-coin', color: 'var(--success)' },
  { id: 'card', label: 'Card', value: cardRevenue.value ? formatCurrency(cardRevenue.value) : '—', icon: 'bi bi-credit-card-2-front', color: 'var(--info)' },
  { id: 'avg-ticket', label: 'Avg ticket', value: avgTicket.value, icon: 'bi bi-people', color: 'var(--teal)' },
])

const filtered = computed(() =>
  sales.value.filter(
    (s) =>
      (!search.value || `${saleInvoice(s)} ${s.customer}`.toLowerCase().includes(search.value.toLowerCase())) &&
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
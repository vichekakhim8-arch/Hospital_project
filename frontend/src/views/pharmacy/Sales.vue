<template>
  <div class="page">
    <PageHeader title="Sales" subtitle="Track every transaction processed at the pharmacy.">
      <template #actions>
        <router-link to="/pharmacy/pos" class="btn btn-primary"><i class="bi bi-plus-circle" aria-hidden="true"></i> New Sale</router-link>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-sales-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search invoice…" label="Search sales" @update:model-value="onFilterChange" />
      <select class="form-select" v-model="methodFilter" aria-label="Filter by method" @change="onFilterChange">
        <option value="">All methods</option>
        <option value="cash">Cash</option>
        <option value="card">Card</option>
        <option value="mobile">Mobile</option>
        <option value="insurance">Insurance</option>
      </select>
      <DateFilter v-model="dateFilter" @update:model-value="onFilterChange" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <LoadingState v-if="store.loading" text="Loading sales…" />

      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Invoice</th><th>Patient</th><th>Method</th><th class="text-right">Total</th><th>Status</th><th>Date</th><th class="text-right">Actions</th></tr></thead>
            <tbody>
              <tr v-for="s in store.sales" :key="s.id">
                <td data-label="Invoice"><span class="strong">{{ s.invoice_number }}</span></td>
                <td data-label="Patient">{{ s.patient?.name || 'Walk-in' }}</td>
                <td data-label="Method"><span class="badge" :class="methodBadge(s.payment_method)">{{ s.payment_method }}</span></td>
                <td data-label="Total" class="text-right strong">{{ formatCurrency(s.total) }}</td>
                <td data-label="Status"><StatusBadge :status="s.payment_status === 'paid' ? 'Completed' : 'Pending'" /></td>
                <td data-label="Date"><span class="muted">{{ formatDateTime(s.created_at) }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View sale" @click="view(s)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!store.sales.length"><td colspan="7"><EmptyState icon="bi bi-receipt" title="No sales found" message="Try adjusting your search or filters." /></td></tr>
            </tbody>
          </table>
        </div>

        <div class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ store.pagination.total }} sales</span>
          <AppPagination :current-page="store.pagination.current_page" :total-pages="store.pagination.last_page" @change="changePage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showView" :title="active?.invoice_number || 'Sale'" size="lg">
      <LoadingState v-if="loadingSale" text="Loading sale details…" />
      <div v-else-if="active" class="sale-detail">
        <div class="rx-row"><span>Invoice</span><strong>{{ active.invoice_number }}</strong></div>
        <div class="rx-row"><span>Patient</span><strong>{{ active.patient?.name || 'Walk-in' }}</strong></div>
        <div class="rx-row"><span>Method</span><strong>{{ active.payment_method }}</strong></div>
        <div class="rx-row"><span>Cashier</span><strong>{{ active.cashier?.name || '—' }}</strong></div>
        <div class="rx-row"><span>Date</span><strong>{{ formatDateTime(active.created_at) }}</strong></div>

        <h4 class="items-title">Items</h4>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Medicine</th><th class="text-right">Qty</th><th class="text-right">Unit price</th><th class="text-right">Total</th></tr></thead>
            <tbody>
              <tr v-for="item in active.items || []" :key="item.id">
                <td>{{ item.medicine?.name || '—' }}</td>
                <td data-label="Qty" class="text-right">{{ item.quantity }}</td>
                <td data-label="Unit price" class="text-right">{{ formatCurrency(item.unit_price) }}</td>
                <td data-label="Total" class="text-right strong">{{ formatCurrency(item.total) }}</td>
              </tr>
              <tr v-if="!(active.items || []).length"><td colspan="4"><EmptyState icon="bi bi-capsule" title="No items" message="This sale has no line items." /></td></tr>
            </tbody>
          </table>
        </div>

        <div class="totals">
          <div class="rx-row"><span>Subtotal</span><strong>{{ formatCurrency(active.subtotal) }}</strong></div>
          <div class="rx-row"><span>Discount</span><strong>{{ formatCurrency(active.discount) }}</strong></div>
          <div class="rx-row"><span>Total</span><strong>{{ formatCurrency(active.total) }}</strong></div>
          <div class="rx-row"><span>Paid</span><strong>{{ formatCurrency(active.paid_amount) }}</strong></div>
          <div class="rx-row"><span>Change</span><strong>{{ formatCurrency(active.change_amount) }}</strong></div>
        </div>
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
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { usePharmacyStore } from '../../stores/pharmacyStore'
import { formatCurrency, formatDateTime } from '../../utils/formatters'

const toast = useToast()
const store = usePharmacyStore()

const search = ref('')
const methodFilter = ref('')
const dateFilter = ref('')
const showView = ref(false)
const active = ref(null)
const loadingSale = ref(false)

const dashboard = computed(() => store.dashboard || {})

const metricCards = computed(() => [
  { id: 'transactions', label: "Today's sales", value: dashboard.value.today_sales ?? 0, icon: 'bi bi-receipt', color: 'var(--primary)' },
  { id: 'revenue', label: "Today's revenue", value: formatCurrency(dashboard.value.today_revenue), icon: 'bi bi-cash-coin', color: 'var(--success)' },
  { id: 'total-revenue', label: 'Total revenue', value: formatCurrency(dashboard.value.total_revenue), icon: 'bi bi-graph-up-arrow', color: 'var(--info)' },
  { id: 'low-stock', label: 'Low stock items', value: dashboard.value.low_stock_items ?? 0, icon: 'bi bi-exclamation-triangle', color: 'var(--warning)' },
])

const start = computed(() => (store.pagination.total ? (store.pagination.current_page - 1) * store.pagination.per_page + 1 : 0))
const end = computed(() => Math.min(store.pagination.current_page * store.pagination.per_page, store.pagination.total))
const hasActiveFilters = computed(() => Boolean(search.value || methodFilter.value || dateFilter.value))

const methodBadge = (m) =>
  ({ cash: 'badge-success', card: 'badge-info', mobile: 'badge-purple', insurance: 'badge-warning' }[m] || 'badge-muted')

function onFilterChange() {
  fetchList(1)
}

function changePage(page) {
  fetchList(page)
}

async function fetchList(page = 1) {
  try {
    await store.fetchSales({
      search: search.value || undefined,
      payment_method: methodFilter.value || undefined,
      date: dateFilter.value || undefined,
      page,
    })
  } catch (error) {
    toast.error(error.message)
  }
}

async function view(s) {
  showView.value = true
  active.value = s
  loadingSale.value = true
  try {
    active.value = await store.fetchSale(s.id)
  } catch (error) {
    toast.error(error.message)
  } finally {
    loadingSale.value = false
  }
}

function printView() {
  window.print()
}

function resetFilters() {
  search.value = ''
  methodFilter.value = ''
  dateFilter.value = ''
  fetchList(1)
}

onMounted(async () => {
  try {
    await Promise.all([fetchList(1), store.fetchDashboard()])
  } catch (error) {
    toast.error(error.message)
  }
})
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
.items-title { margin: 0.9rem 0 0.5rem; font-size: 14px; }
.totals { margin-top: 0.9rem; }
</style>
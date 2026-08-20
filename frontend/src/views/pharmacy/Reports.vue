<template>
  <div class="page">
    <PageHeader title="Pharmacy Reports" subtitle="Insights on sales, inventory and dispensing performance." />

    <LoadingState v-if="loading" text="Loading reports…" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-reports-card-order" />

      <div class="card">
        <div class="card-head"><div><h3>Sales — last 7 days</h3><div class="sub">Daily revenue and transaction counts</div></div></div>
        <div class="chart-bars">
          <div v-for="day in weekSales" :key="day.date" class="bar-row">
            <div class="bar-label"><span class="dot" aria-hidden="true"></span>{{ formatDate(day.date) }}</div>
            <div class="bar-track"><div class="bar-fill" :style="{ width: dayPct(day.total) + '%' }" aria-hidden="true"></div></div>
            <div class="bar-val">{{ formatCurrency(day.total) }} <span class="bar-count">{{ day.count }} sales</span></div>
          </div>
          <EmptyState v-if="!weekSales.length" icon="bi bi-graph-up" title="No sales data" message="Sales from the last 7 days will appear here." />
        </div>
      </div>

      <div class="card mt-3">
        <div class="card-head">
          <div><h3>Recent payments</h3><div class="sub">Latest collection activity</div></div>
          <SearchInput v-model="search" placeholder="Search invoice…" label="Search payments" class="head-search" @update:model-value="onFilterChange" />
        </div>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Invoice</th><th>Patient</th><th>Method</th><th class="text-right">Amount</th><th>Date</th><th>Reference</th><th>Status</th></tr></thead>
            <tbody>
              <tr v-for="p in store.payments" :key="p.id">
                <td data-label="Invoice"><span class="strong">{{ p.pharmacy_sale?.invoice_number || '—' }}</span></td>
                <td data-label="Patient">{{ p.patient?.name || '—' }}</td>
                <td data-label="Method"><span class="badge" :class="methodBadge(p.payment_method)">{{ p.payment_method }}</span></td>
                <td data-label="Amount" class="text-right strong">{{ formatCurrency(p.amount) }}</td>
                <td data-label="Date"><span class="muted">{{ formatDateTime(p.payment_date) }}</span></td>
                <td data-label="Reference"><span class="muted">{{ p.reference_number || '—' }}</span></td>
                <td data-label="Status"><StatusBadge :status="p.status" /></td>
              </tr>
              <tr v-if="!store.payments.length"><td colspan="7"><EmptyState icon="bi bi-wallet2" title="No payments found" message="Payments will appear here." /></td></tr>
            </tbody>
          </table>
        </div>

        <div class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ store.pagination.total }} payments</span>
          <AppPagination :current-page="store.pagination.current_page" :total-pages="store.pagination.last_page" @change="changePage" />
        </div>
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
import { usePharmacyStore } from '../../stores/pharmacyStore'
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters'

const toast = useToast()
const store = usePharmacyStore()

const search = ref('')
const loading = computed(() => store.loading)

const dashboard = computed(() => store.dashboard || {})

const metricCards = computed(() => [
  { id: 'total-revenue', label: 'Total revenue', value: formatCurrency(dashboard.value.total_revenue), icon: 'bi bi-cash-coin', color: 'var(--primary)' },
  { id: 'today-revenue', label: "Today's revenue", value: formatCurrency(dashboard.value.today_revenue), icon: 'bi bi-graph-up-arrow', color: 'var(--success)' },
  { id: 'today-sales', label: "Today's sales", value: dashboard.value.today_sales ?? 0, icon: 'bi bi-receipt', color: 'var(--info)' },
  { id: 'stock-value', label: 'Stock value', value: formatCurrency(dashboard.value.stock_value), icon: 'bi bi-box-seam', color: 'var(--purple)' },
])

const weekSales = computed(() => dashboard.value.sales_last_7_days || [])
const weekMax = computed(() => Math.max(1, ...weekSales.value.map((d) => Number(d.total) || 0)))
const dayPct = (total) => Math.round((Number(total || 0) / weekMax.value) * 100)

const start = computed(() => (store.pagination.total ? (store.pagination.current_page - 1) * store.pagination.per_page + 1 : 0))
const end = computed(() => Math.min(store.pagination.current_page * store.pagination.per_page, store.pagination.total))

const methodBadge = (m) =>
  ({ cash: 'badge-success', card: 'badge-info', mobile: 'badge-purple', insurance: 'badge-warning' }[m] || 'badge-muted')

function onFilterChange() {
  fetchPayments(1)
}

function changePage(page) {
  fetchPayments(page)
}

async function fetchPayments(page = 1) {
  try {
    await store.fetchPayments({ search: search.value || undefined, page })
  } catch (error) {
    toast.error(error.message)
  }
}

onMounted(async () => {
  try {
    await Promise.all([store.fetchDashboard(), fetchPayments(1)])
  } catch (error) {
    toast.error(error.message)
  }
})
</script>

<style scoped>
.chart-bars { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.8rem; }
.bar-row { display: grid; grid-template-columns: 150px 1fr 150px; align-items: center; gap: 0.75rem; }
.bar-label { display: flex; align-items: center; gap: 0.45rem; font-size: 12.5px; color: var(--text); font-weight: 500; }
.bar-label .dot { width: 9px; height: 9px; border-radius: 3px; background: var(--primary); flex-shrink: 0; }
.bar-track { background: var(--gray-100); border-radius: 50px; height: 8px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 50px; background: linear-gradient(90deg, var(--primary), var(--primary-dark)); transition: width var(--transition); }
.bar-val { text-align: right; font-weight: 700; color: var(--text-strong); font-size: 13px; }
.bar-count { display: block; font-size: 11px; color: var(--text-muted); font-weight: 500; }
.head-search { max-width: 260px; }
.table-footer { border-top: 1px solid var(--border); padding-top: 0.85rem; padding-bottom: 0.85rem; }

@media (max-width: 640px) {
  .bar-row { grid-template-columns: 1fr; gap: 0.3rem; }
  .bar-val { text-align: left; }
}
</style>
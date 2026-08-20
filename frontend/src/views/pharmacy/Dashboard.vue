<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <router-link to="/pharmacy/stock" class="btn btn-outline"><i class="bi bi-box-arrow-in-down" aria-hidden="true"></i> Restock</router-link>
        <router-link to="/pharmacy/pos" class="btn btn-primary"><i class="bi bi-cash-register" aria-hidden="true"></i> Open POS</router-link>
      </template>
    </DashboardHeader>

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="pharmacy-dashboard-view"
    />

    <LoadingState v-if="loading" text="Loading pharmacy dashboard…" />

    <template v-else>
      <DraggableStatGrid
        :cards="filteredCards"
        storage-key="pharmacy-dashboard-card-order"
        :view="gridView"
        :search="searchQuery"
      />

      <div class="split-2">
        <div class="card">
          <div class="card-head">
            <div><h3>Low stock watchlist</h3><div class="sub">Reorder before running out</div></div>
            <router-link to="/pharmacy/medicines" class="btn btn-ghost btn-sm">View all</router-link>
          </div>
          <div class="table-wrap">
            <table class="data-table responsive">
              <thead><tr><th>Medicine</th><th>Category</th><th class="text-right">Stock</th><th class="text-right">Min</th></tr></thead>
              <tbody>
                <tr v-for="m in lowStockList" :key="m.id">
                  <td data-label="Medicine"><div class="cell-user"><div class="avatar sm" style="background: var(--danger)"><i class="bi bi-capsule" aria-hidden="true"></i></div><div class="name">{{ m.name }}</div></div></td>
                  <td data-label="Category"><span class="muted">{{ m.category?.name || '—' }}</span></td>
                  <td data-label="Stock" class="text-right"><span class="badge badge-danger">{{ m.stock_quantity }}</span></td>
                  <td data-label="Min" class="text-right muted">{{ m.reorder_level }}</td>
                </tr>
                <tr v-if="!lowStockList.length"><td colspan="4"><EmptyState icon="bi bi-emoji-smile" title="Stock is healthy" message="All stock levels are above minimum." /></td></tr>
              </tbody>
            </table>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Sales — last 7 days</h3><div class="sub">Daily revenue</div></div>
          </div>
          <div class="week-chart">
            <div v-for="day in weekSales" :key="day.date" class="week-col">
              <span class="week-val">{{ formatCurrency(day.total) }}</span>
              <div class="week-bar"><span :style="{ height: dayHeight(day.total) + '%' }" aria-hidden="true"></span></div>
              <span class="week-date">{{ formatDate(day.date) }}</span>
              <span class="week-count">{{ day.count }} sales</span>
            </div>
            <EmptyState v-if="!weekSales.length" icon="bi bi-graph-up" title="No sales data" message="Sales from the last 7 days will appear here." />
          </div>
        </div>
      </div>

      <div class="card mt-3">
        <div class="card-head">
          <div><h3>Recent sales</h3><div class="sub">Latest transactions</div></div>
          <router-link to="/pharmacy/sales" class="btn btn-ghost btn-sm">All sales</router-link>
        </div>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Invoice</th><th>Cashier</th><th>Method</th><th class="text-right">Total</th><th>Date</th></tr></thead>
            <tbody>
              <tr v-for="s in recentSales" :key="s.id">
                <td data-label="Invoice"><span class="strong">{{ s.invoice_number }}</span></td>
                <td data-label="Cashier">{{ s.cashier?.name || '—' }}</td>
                <td data-label="Method"><span class="badge" :class="methodBadge(s.payment_method)">{{ s.payment_method }}</span></td>
                <td data-label="Total" class="text-right strong">{{ formatCurrency(s.total) }}</td>
                <td data-label="Date"><span class="muted">{{ formatDateTime(s.created_at) }}</span></td>
              </tr>
              <tr v-if="!recentSales.length"><td colspan="5"><EmptyState icon="bi bi-receipt" title="No sales yet" message="Sales made at the POS will appear here." /></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { usePharmacyStore } from '../../stores/pharmacyStore'
import { getGreeting, getTodayLabel, formatCurrency, formatDate, formatDateTime } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()
const auth = useAuthStore()
const store = usePharmacyStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Inventory health, sales and dispensing — ${getTodayLabel()}`)

const selectedRange = ref('This Week')
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const loading = computed(() => store.loading)
const dashboard = computed(() => store.dashboard || {})

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const metricCards = computed(() => [
  { id: 'total-medicines', label: 'Total Medicines', value: dashboard.value.total_medicines ?? 0, icon: 'bi bi-capsule', color: 'var(--primary)', group: 'Inventory' },
  { id: 'low-stock', label: 'Low Stock Items', value: dashboard.value.low_stock_items ?? 0, icon: 'bi bi-exclamation-triangle', color: 'var(--danger)', group: 'Inventory' },
  { id: 'stock-value', label: 'Stock Value', value: formatCurrency(dashboard.value.stock_value), icon: 'bi bi-cash-stack', color: 'var(--purple)', group: 'Inventory' },
  { id: 'today-sales', label: "Today's Sales", value: dashboard.value.today_sales ?? 0, icon: 'bi bi-receipt', color: 'var(--info)', group: 'Sales' },
  { id: 'today-revenue', label: "Today's Revenue", value: formatCurrency(dashboard.value.today_revenue), icon: 'bi bi-cash-coin', color: 'var(--success)', group: 'Sales' },
  { id: 'total-revenue', label: 'Total Revenue', value: formatCurrency(dashboard.value.total_revenue), icon: 'bi bi-graph-up-arrow', color: 'var(--warning)', group: 'Sales' },
])

const lowStockList = computed(() => dashboard.value.low_stock_medicines || [])
const recentSales = computed(() => dashboard.value.recent_sales || [])
const weekSales = computed(() => dashboard.value.sales_last_7_days || [])

const weekMax = computed(() => Math.max(1, ...weekSales.value.map((d) => Number(d.total) || 0)))
const dayHeight = (total) => Math.round((Number(total || 0) / weekMax.value) * 100)

const methodBadge = (m) =>
  ({ cash: 'badge-success', card: 'badge-info', mobile: 'badge-purple', insurance: 'badge-warning' }[m] || 'badge-muted')

onMounted(async () => {
  try {
    await store.fetchDashboard()
  } catch (error) {
    toast.error(error.message)
  }
})
</script>

<style scoped>
.week-chart {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 0.5rem;
  padding: 1.25rem;
  align-items: end;
}
.week-col {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3rem;
  min-width: 0;
}
.week-val {
  font-size: 10.5px;
  font-weight: 700;
  color: var(--text-strong);
  white-space: nowrap;
}
.week-bar {
  width: 100%;
  max-width: 42px;
  height: 110px;
  display: flex;
  align-items: flex-end;
  background: var(--gray-100);
  border-radius: 8px;
  overflow: hidden;
}
.week-bar span {
  display: block;
  width: 100%;
  min-height: 4px;
  background: linear-gradient(180deg, var(--primary), var(--primary-dark));
  border-radius: 8px;
  transition: height var(--transition);
}
.week-date {
  font-size: 10.5px;
  color: var(--text-muted);
  white-space: nowrap;
}
.week-count {
  font-size: 10px;
  color: var(--text-muted);
}
@media (max-width: 700px) {
  .week-chart { grid-template-columns: repeat(4, 1fr); }
}
</style>
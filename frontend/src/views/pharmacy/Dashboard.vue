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
                <td data-label="Medicine"><div class="cell-user"><div class="avatar sm" :style="{background:catMeta(m.categoryId).color}"><i class="bi" :class="catMeta(m.categoryId).icon" aria-hidden="true"></i></div><div class="name">{{ m.name }}</div></div></td>
                <td data-label="Category"><span class="muted">{{ catName(m.categoryId) }}</span></td>
                <td data-label="Stock" class="text-right"><span class="badge badge-danger">{{ m.stock }} {{ m.unit }}</span></td>
                <td data-label="Min" class="text-right muted">{{ m.min }}</td>
              </tr>
              <tr v-if="!lowStockList.length"><td colspan="4"><EmptyState icon="bi bi-emoji-smile" title="Stock is healthy" message="All stock levels are above minimum." /></td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Inventory value</h3><div class="sub">By purchase cost</div></div>
        </div>
        <div class="dash-donut">
          <div class="donut" :style="donutStyle" role="img" aria-label="Inventory value by category"></div>
          <div class="donut-legend">
            <div v-for="c in categoryValues" :key="c.id" class="legend-row">
              <span class="dot" :style="{background:c.color}" aria-hidden="true"></span>
              <span class="legend-name">{{ c.name }}</span>
              <span class="legend-val">{{ currency(c.value) }}</span>
            </div>
          </div>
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
          <thead><tr><th>Invoice</th><th>Customer</th><th>Method</th><th class="text-right">Total</th><th>Date</th></tr></thead>
          <tbody>
            <tr v-for="s in pharmacy.sales.slice(0,5)" :key="s.id">
              <td data-label="Invoice"><span class="strong">{{ s.invoice }}</span></td>
              <td data-label="Customer">{{ s.customer }}</td>
              <td data-label="Method"><span class="badge" :class="methodBadge(s.method)">{{ s.method }}</span></td>
              <td data-label="Total" class="text-right strong">{{ currency(s.total) }}</td>
              <td data-label="Date"><span class="muted">{{ s.date }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { pharmacy, currency, catName, catMeta, todaySales } from './data.js'

const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Inventory health, sales and dispensing — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const lowStockList = computed(() => pharmacy.medicines.filter((m) => m.stock <= m.min))

const metricCards = computed(() => {
  const totalSale = pharmacy.sales.reduce((s, x) => s + x.total, 0)
  const totalPurchase = pharmacy.stock
    .filter((e) => e.type === 'purchase')
    .reduce((s, e) => {
      const med = pharmacy.medicines.find((m) => m.name === e.medicine)
      return s + e.qty * (med ? med.cost : 0)
    }, 0)

  return [
    { id: 'total-sale', label: 'Total Sale', value: currency(totalSale), icon: 'bi bi-cash-coin', color: 'var(--primary)', change: '12%', group: 'Financial Summary' },
    { id: 'gross-profit', label: 'Gross Profit', value: currency(totalSale * 0.26), icon: 'bi bi-graph-up-arrow', color: 'var(--success)', change: '9%', group: 'Financial Summary' },
    { id: 'total-purchase', label: 'Total Purchase', value: currency(totalPurchase), icon: 'bi bi-box-seam', color: 'var(--purple)', change: '5%', group: 'Purchase / Due' },
    { id: 'purchase-due', label: 'Purchase due', value: currency(totalPurchase * 0.29), icon: 'bi bi-hourglass-split', color: 'var(--warning)', change: 'needs pay', trend: 'down', group: 'Purchase / Due' },
  ]
})

const categoryValues = computed(() => {
  const map = {}
  pharmacy.medicines.forEach((m) => {
    const c = catMeta(m.categoryId)
    map[c.id] = map[c.id] || { id: c.id, name: c.name, color: c.color, value: 0 }
    map[c.id].value += m.stock * m.cost
  })
  return Object.values(map).sort((a, b) => b.value - a.value)
})

const donutStyle = computed(() => {
  const segs = categoryValues.value
  const total = segs.reduce((s, c) => s + c.value, 0) || 1
  let acc = 0
  const stops = segs.map((c) => {
    const start = (acc / total) * 100
    acc += c.value
    const end = (acc / total) * 100
    return `${c.color} ${start}% ${end}%`
  })
  return { background: `conic-gradient(${stops.join(',')})` }
})

const methodBadge = (m) =>
  ({ Cash: 'badge-success', Card: 'badge-info', Mobile: 'badge-purple' }[m] || 'badge-muted')
</script>

<style scoped>
.dash-donut {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  flex-wrap: wrap;
}
.donut {
  width: 132px;
  height: 132px;
  border-radius: 50%;
  flex-shrink: 0;
  position: relative;
  box-shadow: var(--shadow-sm);
}
.donut::after {
  content: '';
  position: absolute;
  inset: 26px;
  background: var(--surface);
  border-radius: 50%;
}
.donut-legend { flex: 1; min-width: 170px; }
.legend-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.35rem 0;
  font-size: 13px;
}
.legend-row .dot { width: 10px; height: 10px; border-radius: 3px; }
.legend-name { flex: 1; }
.legend-val { font-weight: 700; color: var(--text-strong); }
</style>

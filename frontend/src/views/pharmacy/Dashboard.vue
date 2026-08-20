<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" :ranges="timeRanges" />
      </template>
      <template #actions>
        <router-link to="/pharmacy/stock" class="btn btn-outline"><i class="bi bi-box-arrow-in-down" aria-hidden="true"></i> {{ t('pharmacy.dashboard.restock') }}</router-link>
        <router-link to="/pharmacy/pos" class="btn btn-primary"><i class="bi bi-cash-register" aria-hidden="true"></i> {{ t('pharmacy.dashboard.openPos') }}</router-link>
      </template>
    </DashboardHeader>

    <LoadingState v-if="loading" :rows="3" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <DraggableStatGrid
      v-else
      :cards="metricCards"
      storage-key="pharmacy-dashboard-card-order"
    />

    <div class="split-2" v-if="!loading && !error">
      <div class="card">
        <div class="card-head">
          <div><h3>{{ t('pharmacy.dashboard.lowStockWatchlist') }}</h3><div class="sub">{{ t('pharmacy.dashboard.reorderSubtitle') }}</div></div>
          <router-link to="/pharmacy/medicines" class="btn btn-ghost btn-sm">{{ t('pharmacy.dashboard.viewAll') }}</router-link>
        </div>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>{{ t('pharmacy.dashboard.medicine') }}</th><th>{{ t('pharmacy.dashboard.category') }}</th><th class="text-right">{{ t('pharmacy.dashboard.stock') }}</th><th class="text-right">{{ t('pharmacy.dashboard.min') }}</th></tr></thead>
            <tbody>
              <tr v-for="m in lowStockList" :key="m.id">
                <td :data-label="t('pharmacy.dashboard.medicine')"><div class="cell-user"><div class="avatar sm" :style="{background:catMetaOf(m).color}"><i class="bi" :class="catMetaOf(m).icon" aria-hidden="true"></i></div><div class="name">{{ m.name }}</div></div></td>
                <td :data-label="t('pharmacy.dashboard.category')"><span class="muted">{{ catNameOf(m) }}</span></td>
                <td :data-label="t('pharmacy.dashboard.stock')" class="text-right"><span class="badge badge-danger">{{ m.stock }} {{ m.unit }}</span></td>
                <td :data-label="t('pharmacy.dashboard.min')" class="text-right muted">{{ minOf(m) }}</td>
              </tr>
              <tr v-if="!lowStockList.length"><td colspan="4"><EmptyState icon="bi bi-emoji-smile" :title="t('pharmacy.dashboard.stockHealthy')" :message="t('pharmacy.dashboard.stockHealthyMessage')" /></td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>{{ t('pharmacy.dashboard.inventoryValue') }}</h3><div class="sub">{{ t('pharmacy.dashboard.byPurchaseCost') }}</div></div>
        </div>
        <div class="dash-donut">
          <div v-if="categoryValues.length" class="donut" :style="donutStyle" role="img" :aria-label="t('pharmacy.dashboard.inventoryValueAria')"></div>
          <div v-else class="empty-state"><i class="bi bi-box-seam" aria-hidden="true"></i><p>{{ t('pharmacy.dashboard.stockHealthyMessage') }}</p></div>
          <div class="donut-legend">
            <div v-for="c in categoryValues" :key="c.id" class="legend-row">
              <span class="dot" :style="{background:c.color}" aria-hidden="true"></span>
              <span class="legend-name">{{ c.name }}</span>
              <span class="legend-val">{{ currency(c.value) }}</span>
            </div>
            <p v-if="!categoryValues.length" class="muted">{{ t('pharmacy.dashboard.stockHealthyMessage') }}</p>
          </div>
        </div>
      </div>
    </div>

    <div class="card mt-3" v-if="!loading && !error">
      <div class="card-head">
        <div><h3>{{ t('pharmacy.dashboard.recentSales') }}</h3><div class="sub">{{ t('pharmacy.dashboard.latestTransactions') }}</div></div>
        <router-link to="/pharmacy/sales" class="btn btn-ghost btn-sm">{{ t('pharmacy.dashboard.allSales') }}</router-link>
      </div>
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>{{ t('pharmacy.dashboard.invoice') }}</th><th>{{ t('pharmacy.dashboard.customer') }}</th><th>{{ t('pharmacy.dashboard.method') }}</th><th class="text-right">{{ t('pharmacy.dashboard.total') }}</th><th>{{ t('pharmacy.dashboard.date') }}</th></tr></thead>
          <tbody>
            <tr v-for="s in recentSales" :key="s.id">
              <td :data-label="t('pharmacy.dashboard.invoice')"><span class="strong">{{ saleInvoice(s) }}</span></td>
              <td :data-label="t('pharmacy.dashboard.customer')">{{ s.customer }}</td>
              <td :data-label="t('pharmacy.dashboard.method')"><span class="badge" :class="methodBadge(s.method)">{{ s.method }}</span></td>
              <td :data-label="t('pharmacy.dashboard.total')" class="text-right strong">{{ currency(s.total) }}</td>
              <td :data-label="t('pharmacy.dashboard.date')"><span class="muted">{{ formatDateTime(s.date) }}</span></td>
            </tr>
            <tr v-if="!recentSales.length"><td colspan="5"><EmptyState icon="bi bi-receipt" title="No sales yet" message="Transactions will appear here once recorded." /></td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { getTodayLabel, formatCurrency, formatDateTime } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getPharmacyDashboard } from '../../services/dashboardService'
import { getMedicines, getCategories, getSales } from '../../services/pharmacyService'

const { t } = useI18n()

const greeting = computed(() => {
  const hour = new Date().getHours()
  const part = hour < 12 ? t('pharmacy.dashboard.greetingMorning') : hour < 18 ? t('pharmacy.dashboard.greetingAfternoon') : t('pharmacy.dashboard.greetingEvening')
  return `${part}, Pharmacy`
})
const subtitle = computed(() => t('pharmacy.dashboard.subtitle', { date: getTodayLabel() }))

const selectedRange = ref(t('pharmacy.dashboard.timeRangeThisMonth'))
const timeRanges = [
  t('pharmacy.dashboard.timeRangeToday'),
  t('pharmacy.dashboard.timeRangeYesterday'),
  t('pharmacy.dashboard.timeRangeThisMonth'),
  t('pharmacy.dashboard.timeRangeLastMonth'),
  t('pharmacy.dashboard.timeRangeThisYear'),
  t('pharmacy.dashboard.timeRangeLastYear'),
]

const loading = ref(false)
const error = ref('')
const stats = ref({})
const medicines = ref([])
const categories = ref([])
const sales = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    stats.value = await getPharmacyDashboard({ period: selectedRange.value })
    if (!stats.value || typeof stats.value !== 'object') stats.value = {}
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  loadMedicines()
  loadCategories()
  loadSales()
}

async function loadMedicines() {
  try {
    medicines.value = toList(await getMedicines())
  } catch {
    medicines.value = []
  }
}

async function loadCategories() {
  try {
    categories.value = toList(await getCategories())
  } catch {
    categories.value = []
  }
}

async function loadSales() {
  try {
    sales.value = toList(await getSales())
  } catch {
    sales.value = []
  }
}

onMounted(fetchAll)

const catMetaOf = (m) => {
  const id = m.category_id ?? m.categoryId ?? (typeof m.category === 'object' && m.category ? m.category.id : m.category)
  const cat = categories.value.find((c) => String(c.id) === String(id))
  return cat || { name: '—', color: 'var(--gray-400)', icon: 'bi-question' }
}
const catNameOf = (m) => catMetaOf(m).name
const minOf = (m) => toNumber(m.reorder_level ?? m.min_stock ?? m.min)
const saleInvoice = (s) => s.invoice ?? s.invoice_number ?? s.reference ?? '—'

const lowStockList = computed(() => medicines.value.filter((m) => toNumber(m.stock) <= toNumber(minOf(m)) && minOf(m) > 0))
const recentSales = computed(() => sales.value.slice(0, 5))

const statValue = (key, formatter) => {
  const v = stats.value[key]
  if (v === undefined || v === null || v === '') return '—'
  return formatter ? formatter(v) : v
}

const metricCards = computed(() => [
  { id: 'total-sale', label: t('pharmacy.dashboard.totalSale'), value: statValue('total_sale', formatCurrency), icon: 'bi bi-cash-coin', color: 'var(--primary)', group: t('pharmacy.dashboard.financialSummary') },
  { id: 'gross-profit', label: t('pharmacy.dashboard.grossProfit'), value: statValue('gross_profit', formatCurrency), icon: 'bi bi-graph-up-arrow', color: 'var(--success)', group: t('pharmacy.dashboard.financialSummary') },
  { id: 'total-purchase', label: t('pharmacy.dashboard.totalPurchase'), value: statValue('total_purchase', formatCurrency), icon: 'bi bi-box-seam', color: 'var(--teal)', group: t('pharmacy.dashboard.purchaseDueGroup') },
  { id: 'purchase-due', label: t('pharmacy.dashboard.purchaseDue'), value: statValue('purchase_due', formatCurrency), icon: 'bi bi-hourglass-split', color: 'var(--warning)', group: t('pharmacy.dashboard.purchaseDueGroup') },
])

const categoryValues = computed(() => {
  const map = {}
  medicines.value.forEach((m) => {
    const meta = catMetaOf(m)
    const id = String(meta.id ?? meta.name)
    map[id] = map[id] || { id, name: meta.name, color: meta.color, value: 0 }
    map[id].value += toNumber(m.stock) * toNumber(m.cost)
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

const currency = formatCurrency
const toNumber = (v) => {
  if (v === null || v === undefined || v === '') return 0
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}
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
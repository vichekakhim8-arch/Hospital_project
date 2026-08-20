<template>
  <div class="page">
    <PageHeader :title="t('pharmacy.reports.title')" :subtitle="t('pharmacy.reports.subtitle')">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="fetchAll"><i class="bi bi-calendar3" aria-hidden="true"></i> {{ t('pharmacy.reports.last30Days') }}</button>
        <button class="btn btn-primary" type="button" @click="handleExport"><i class="bi bi-download" aria-hidden="true"></i> {{ t('pharmacy.reports.export') }}</button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-reports-card-order" />

      <div class="split-2">
        <div class="card">
          <div class="card-head"><div><h3>{{ t('pharmacy.reports.salesByCategory') }}</h3><div class="sub">{{ t('pharmacy.reports.revenueContribution') }}</div></div></div>
          <div class="chart-bars">
            <div v-for="c in categorySales" :key="c.id" class="bar-row">
              <div class="bar-label"><span class="dot" :style="{background:c.color}" aria-hidden="true"></span>{{ c.name }}</div>
              <div class="bar-track"><div class="bar-fill" :style="{width:c.pct+'%', background:c.color}" aria-hidden="true"></div></div>
              <div class="bar-val">{{ formatCurrency(c.value) }}</div>
            </div>
            <EmptyState v-if="!categorySales.length" icon="bi bi-pie-chart" :title="t('pharmacy.reports.salesByCategory')" message="No category data available yet." />
          </div>
        </div>

        <div class="card">
          <div class="card-head"><div><h3>{{ t('pharmacy.reports.paymentMix') }}</h3><div class="sub">{{ t('pharmacy.reports.transactionsByMethod') }}</div></div></div>
          <div class="donut-wrap">
            <div v-if="methodMix.length" class="donut" :style="donutStyle" role="img" :aria-label="t('pharmacy.reports.paymentMixAria')"></div>
            <div class="donut-legend">
              <div v-for="m in methodMix" :key="m.name" class="legend-row">
                <span class="dot" :style="{background:m.color}" aria-hidden="true"></span>
                <span class="legend-name">{{ m.name }}</span>
                <span class="legend-val">{{ m.count }}</span>
              </div>
              <EmptyState v-if="!methodMix.length" icon="bi bi-cash-coin" :title="t('pharmacy.reports.paymentMix')" message="No payment data available yet." />
            </div>
          </div>
        </div>
      </div>

      <div class="card mt-3">
        <div class="card-head"><div><h3>{{ t('pharmacy.reports.topSelling') }}</h3><div class="sub">{{ t('pharmacy.reports.byDispensedQty') }}</div></div></div>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>{{ t('pharmacy.reports.medicine') }}</th><th>{{ t('pharmacy.reports.category') }}</th><th class="text-right">{{ t('pharmacy.reports.sold') }}</th><th class="text-right">{{ t('pharmacy.reports.revenue') }}</th><th>{{ t('pharmacy.reports.status') }}</th></tr></thead>
            <tbody>
              <tr v-for="m in topMeds" :key="m.id">
                <td :data-label="t('pharmacy.reports.medicine')"><div class="cell-user"><div class="avatar sm" :style="{background:catMetaOf(m).color}"><i class="bi" :class="catMetaOf(m).icon" aria-hidden="true"></i></div><div class="name">{{ m.name }}</div></div></td>
                <td :data-label="t('pharmacy.reports.category')"><span class="muted">{{ catNameOf(m) }}</span></td>
                <td :data-label="t('pharmacy.reports.sold')" class="text-right strong">{{ m.sold }}</td>
                <td :data-label="t('pharmacy.reports.revenue')" class="text-right strong">{{ formatCurrency(m.revenue) }}</td>
                <td :data-label="t('pharmacy.reports.status')"><span class="badge" :class="isLow(m) ? 'badge-danger' : 'badge-success'">{{ isLow(m) ? t('pharmacy.reports.low') : t('pharmacy.reports.ok') }}</span></td>
              </tr>
              <tr v-if="!topMeds.length"><td colspan="5"><EmptyState icon="bi bi-capsule" :title="t('pharmacy.reports.topSelling')" message="No dispensing data available yet." /></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getMedicines, getCategories, getSales, getPrescriptions, getStock } from '../../services/pharmacyService'
import { formatCurrency, toNumber } from '../../utils/formatters.js'

const { t } = useI18n()
const toast = useToast()

const loading = ref(false)
const error = ref('')
const medicines = ref([])
const categories = ref([])
const sales = ref([])
const prescriptions = ref([])
const stockEntries = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    const [medsRes, catsRes, salesRes, rxRes, stockRes] = await Promise.allSettled([
      getMedicines(),
      getCategories(),
      getSales(),
      getPrescriptions(),
      getStock(),
    ])
    if (medsRes.status === 'fulfilled') medicines.value = toList(medsRes.value)
    if (catsRes.status === 'fulfilled') categories.value = toList(catsRes.value)
    if (salesRes.status === 'fulfilled') sales.value = toList(salesRes.value)
    if (rxRes.status === 'fulfilled') prescriptions.value = toList(rxRes.value)
    if (stockRes.status === 'fulfilled') stockEntries.value = toList(stockRes.value)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const catIdOf = (m) => m.category_id ?? m.categoryId ?? (typeof m.category === 'object' && m.category ? m.category.id : m.category)
const catMetaOf = (m) => {
  const cat = categories.value.find((c) => String(c.id) === String(catIdOf(m)))
  return cat || { name: '—', color: 'var(--gray-400)', icon: 'bi-question' }
}
const catNameOf = (m) => catMetaOf(m).name
const minOf = (m) => toNumber(m.reorder_level ?? m.min_stock ?? m.min)
const isLow = (m) => minOf(m) > 0 && toNumber(m.stock) <= minOf(m)

const totalSales = computed(() => sales.value.reduce((sum, x) => sum + toNumber(x.total ?? x.amount), 0))
const low = computed(() => medicines.value.filter((m) => isLow(m)).length)

const metricCards = computed(() => [
  { id: 'total-sales', label: t('pharmacy.reports.totalSales'), value: sales.value.length ? formatCurrency(totalSales.value) : '—', icon: 'bi bi-cash-coin', color: 'var(--primary)' },
  { id: 'skus', label: t('pharmacy.reports.skus'), value: medicines.value.length, icon: 'bi bi-capsule', color: 'var(--success)' },
  { id: 'low-stock', label: t('pharmacy.reports.lowStock'), value: low.value, icon: 'bi bi-exclamation-triangle', color: 'var(--warning)' },
  { id: 'prescriptions', label: t('pharmacy.reports.prescriptions'), value: prescriptions.value.length, icon: 'bi bi-prescription2', color: 'var(--teal)' },
])

const categorySales = computed(() => {
  const map = {}
  medicines.value.forEach((m) => {
    const meta = catMetaOf(m)
    const id = String(meta.id ?? meta.name)
    map[id] = map[id] || { id, name: meta.name, color: meta.color, value: 0 }
    map[id].value += toNumber(m.price) * Math.max(0, toNumber(m.stock))
  })
  const arr = Object.values(map).sort((a, b) => b.value - a.value)
  const max = Math.max(1, ...arr.map((a) => a.value))
  arr.forEach((a) => (a.pct = Math.round((a.value / max) * 100)))
  return arr
})

const methodMix = computed(() => {
  const colors = { Cash: '#16a34a', Card: '#0284c7', Mobile: '#7c3aed' }
  const map = {}
  sales.value.forEach((s) => {
    const key = s.method || 'Other'
    map[key] = map[key] || { name: key, count: 0, color: colors[key] || '#94a3b8' }
    map[key].count++
  })
  return Object.values(map)
})

const donutStyle = computed(() => {
  const total = methodMix.value.reduce((s, m) => s + m.count, 0) || 1
  let acc = 0
  const stops = methodMix.value.map((m) => {
    const start = (acc / total) * 100
    acc += m.count
    return `${m.color} ${start}% ${(acc / total) * 100}%`
  })
  return { background: `conic-gradient(${stops.join(',')})` }
})

const soldByMedicine = computed(() => {
  const map = new Map()
  stockEntries.value.forEach((e) => {
    if (String(e.type).toLowerCase() === 'sale') {
      const qty = Math.abs(toNumber(e.qty))
      const key = e.medicine_name ?? e.medicine ?? e.medicine_id
      map.set(key, (map.get(key) || 0) + qty)
    }
  })
  return map
})

const topMeds = computed(() =>
  medicines.value
    .map((m) => {
      const sold = soldByMedicine.value.get(m.name) ?? soldByMedicine.value.get(String(m.id)) ?? 0
      return { ...m, sold, revenue: sold * toNumber(m.price) }
    })
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 6)
)

const handleExport = () => window.print()
</script>

<style scoped>
.chart-bars { padding: 1.25rem; display: flex; flex-direction: column; gap: 0.8rem; }
.bar-row { display: grid; grid-template-columns: 150px 1fr 90px; align-items: center; gap: 0.75rem; }
.bar-label { display: flex; align-items: center; gap: 0.45rem; font-size: 12.5px; color: var(--text); font-weight: 500; }
.bar-label .dot { width: 9px; height: 9px; border-radius: 3px; flex-shrink: 0; }
.bar-track { background: var(--gray-100); border-radius: 50px; height: 8px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 50px; transition: width var(--transition); }
.bar-val { text-align: right; font-weight: 700; color: var(--text-strong); font-size: 13px; }

.donut-wrap { display: flex; align-items: center; gap: 1.25rem; padding: 1.25rem; flex-wrap: wrap; }
.donut { width: 120px; height: 120px; border-radius: 50%; position: relative; flex-shrink: 0; }
.donut::after { content: ''; position: absolute; inset: 24px; background: var(--surface); border-radius: 50%; }
.donut-legend { flex: 1; min-width: 150px; }
.legend-row { display: flex; align-items: center; gap: 0.55rem; padding: 0.35rem 0; font-size: 13px; }
.legend-row .dot { width: 10px; height: 10px; border-radius: 3px; }
.legend-name { flex: 1; }
.legend-val { font-weight: 700; color: var(--text-strong); }

@media (max-width: 640px) {
  .bar-row { grid-template-columns: 1fr; gap: 0.3rem; }
  .bar-val { text-align: left; }
}
</style>
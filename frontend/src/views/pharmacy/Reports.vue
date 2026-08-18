<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Pharmacy Reports</h1>
        <p class="page-subtitle">Insights on sales, inventory and dispensing performance.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-calendar3"></i> Last 30 days</button>
        <button class="btn btn-primary"><i class="bi bi-download"></i> Export</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-cash-coin"></i></div><div class="stat-body"><span class="stat-value">{{ currency(totalSales) }}</span><span class="stat-label">Total sales</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-capsule"></i></div><div class="stat-body"><span class="stat-value">{{ pharmacy.medicines.length }}</span><span class="stat-label">SKUs</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-exclamation-triangle"></i></div><div class="stat-body"><span class="stat-value">{{ low }}</span><span class="stat-label">Low stock</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-prescription2"></i></div><div class="stat-body"><span class="stat-value">{{ pharmacy.prescriptions.length }}</span><span class="stat-label">Prescriptions</span></div></div>
    </div>

    <div class="split-2">
      <div class="card">
        <div class="card-head"><div><h3>Sales by category</h3><div class="sub">Revenue contribution</div></div></div>
        <div class="chart-bars">
          <div v-for="c in categorySales" :key="c.id" class="bar-row">
            <div class="bar-label"><span class="dot" :style="{background:c.color}"></span>{{ c.name }}</div>
            <div class="bar-track"><div class="bar-fill" :style="{width:c.pct+'%', background:c.color}"></div></div>
            <div class="bar-val">{{ currency(c.value) }}</div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head"><div><h3>Payment mix</h3><div class="sub">Transactions by method</div></div></div>
        <div class="donut-wrap">
          <div class="donut" :style="donutStyle"></div>
          <div class="donut-legend">
            <div v-for="m in methodMix" :key="m.name" class="legend-row">
              <span class="dot" :style="{background:m.color}"></span>
              <span class="legend-name">{{ m.name }}</span>
              <span class="legend-val">{{ m.count }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card mt-3">
      <div class="card-head"><div><h3>Top selling medicines</h3><div class="sub">By dispensed quantity</div></div></div>
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Medicine</th><th>Category</th><th class="text-right">Sold</th><th class="text-right">Revenue</th><th>Status</th></tr></thead>
          <tbody>
            <tr v-for="m in topMeds" :key="m.id">
              <td data-label="Medicine"><div class="cell-user"><div class="avatar sm" :style="{background:catMeta(m.categoryId).color}"><i class="bi" :class="catMeta(m.categoryId).icon"></i></div><div class="name">{{ m.name }}</div></div></td>
              <td data-label="Category"><span class="muted">{{ catName(m.categoryId) }}</span></td>
              <td data-label="Sold" class="text-right strong">{{ m.sold }}</td>
              <td data-label="Revenue" class="text-right strong">{{ currency(m.revenue) }}</td>
              <td data-label="Status"><span class="badge" :class="m.stock <= m.min ? 'badge-danger' : 'badge-success'">{{ m.stock <= m.min ? 'Low' : 'OK' }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { pharmacy, currency, catName, catMeta, lowStockCount } from './data.js'

const low = lowStockCount()
const totalSales = computed(() => pharmacy.sales.reduce((s, x) => s + x.total, 0))

const categorySales = computed(() => {
  const map = {}
  pharmacy.medicines.forEach((m) => {
    const c = catMeta(m.categoryId)
    map[c.id] = map[c.id] || { id: c.id, name: c.name, color: c.color, value: 0 }
    map[c.id].value += m.price * Math.max(0, m.stock)
  })
  const arr = Object.values(map).sort((a, b) => b.value - a.value)
  const max = Math.max(1, ...arr.map((a) => a.value))
  arr.forEach((a) => (a.pct = Math.round((a.value / max) * 100)))
  return arr
})

const methodMix = computed(() => {
  const colors = { Cash: '#10b981', Card: '#0ea5e9', Mobile: '#8b5cf6' }
  const map = {}
  pharmacy.sales.forEach((s) => {
    map[s.method] = map[s.method] || { name: s.method, count: 0, color: colors[s.method] || '#94a3b8' }
    map[s.method].count++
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

const topMeds = computed(() =>
  [...pharmacy.medicines]
    .map((m) => ({ ...m, sold: Math.round(m.price * 3 + m.stock * 0.4), revenue: Math.round((m.price * 3 + m.stock * 0.4) * m.price * 100) / 100 }))
    .sort((a, b) => b.sold - a.sold)
    .slice(0, 6)
)
</script>

<style scoped>
.chart-bars { padding: 1.5rem; display: flex; flex-direction: column; gap: 0.9rem; }
.bar-row { display: grid; grid-template-columns: 160px 1fr 90px; align-items: center; gap: 0.8rem; }
.bar-label { display: flex; align-items: center; gap: 0.5rem; font-size: 0.82rem; color: var(--text); font-weight: 500; }
.bar-label .dot { width: 10px; height: 10px; border-radius: 3px; flex-shrink: 0; }
.bar-track { background: var(--gray-100); border-radius: 50px; height: 10px; overflow: hidden; }
.bar-fill { height: 100%; border-radius: 50px; transition: width var(--transition); }
.bar-val { text-align: right; font-weight: 700; color: var(--text-strong); font-size: 0.85rem; }

.donut-wrap { display: flex; align-items: center; gap: 1.5rem; padding: 1.5rem; flex-wrap: wrap; }
.donut { width: 130px; height: 130px; border-radius: 50%; position: relative; flex-shrink: 0; }
.donut::after { content: ''; position: absolute; inset: 26px; background: var(--surface); border-radius: 50%; }
.donut-legend { flex: 1; min-width: 160px; }
.legend-row { display: flex; align-items: center; gap: 0.6rem; padding: 0.4rem 0; font-size: 0.85rem; }
.legend-row .dot { width: 12px; height: 12px; border-radius: 4px; }
.legend-name { flex: 1; }
.legend-val { font-weight: 700; color: var(--text-strong); }

@media (max-width: 640px) {
  .bar-row { grid-template-columns: 1fr; gap: 0.3rem; }
  .bar-val { text-align: left; }
}
</style>

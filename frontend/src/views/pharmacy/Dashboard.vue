<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Pharmacy Dashboard</h1>
        <p class="page-subtitle">Inventory health, sales and dispensing at a glance.</p>
      </div>
      <div class="page-actions">
        <router-link to="/pharmacy/pos" class="btn btn-primary"><i class="bi bi-cash-register"></i> Open POS</router-link>
        <router-link to="/pharmacy/stock" class="btn btn-outline"><i class="bi bi-box-arrow-in-down"></i> Restock</router-link>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--primary)"><i class="bi bi-capsule"></i></div>
        <div class="stat-body">
          <span class="stat-value">{{ pharmacy.medicines.length }}</span>
          <span class="stat-label">Medicine types</span>
          <span class="stat-change up"><i class="bi bi-arrow-up-short"></i> 4 new</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-circle"></i></div>
        <div class="stat-body">
          <span class="stat-value">{{ inStock }}</span>
          <span class="stat-label">In stock</span>
          <span class="stat-change up"><i class="bi bi-graph-up-arrow"></i> 92%</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--danger)"><i class="bi bi-exclamation-triangle"></i></div>
        <div class="stat-body">
          <span class="stat-value">{{ lowStock }}</span>
          <span class="stat-label">Low stock alerts</span>
          <span class="stat-change down"><i class="bi bi-arrow-down-short"></i> needs reorder</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--purple)"><i class="bi bi-cash-coin"></i></div>
        <div class="stat-body">
          <span class="stat-value">{{ currency(todaySales()) }}</span>
          <span class="stat-label">Today's sales</span>
          <span class="stat-change up"><i class="bi bi-arrow-up-short"></i> 12%</span>
        </div>
      </div>
    </div>

    <div class="split-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Low stock watchlist</h3><div class="sub">Reorder before running out</div></div>
          <router-link to="/pharmacy/medicines" class="btn btn-ghost btn-sm">View all</router-link>
        </div>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Medicine</th><th>Category</th><th class="text-right">Stock</th><th class="text-right">Min</th></tr></thead>
            <tbody>
              <tr v-for="m in lowStockList" :key="m.id">
                <td><div class="cell-user"><div class="avatar sm" :style="{background:catMeta(m.categoryId).color}"><i class="bi" :class="catMeta(m.categoryId).icon"></i></div><div class="name">{{ m.name }}</div></div></td>
                <td><span class="muted">{{ catName(m.categoryId) }}</span></td>
                <td class="text-right"><span class="badge badge-danger">{{ m.stock }} {{ m.unit }}</span></td>
                <td class="text-right muted">{{ m.min }}</td>
              </tr>
              <tr v-if="!lowStockList.length"><td colspan="4"><div class="empty-state"><i class="bi bi-emoji-smile"></i><p>All stock levels are healthy</p></div></td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Inventory value</h3><div class="sub">By purchase cost</div></div>
        </div>
        <div class="dash-donut">
          <div class="donut" :style="donutStyle"></div>
          <div class="donut-legend">
            <div v-for="c in categoryValues" :key="c.id" class="legend-row">
              <span class="dot" :style="{background:c.color}"></span>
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
import { computed } from 'vue'
import { pharmacy, currency, catName, catMeta, lowStockCount, todaySales } from './data.js'

const lowStock = lowStockCount()
const inStock = computed(() => pharmacy.medicines.filter((m) => m.stock > m.min).length)
const lowStockList = computed(() => pharmacy.medicines.filter((m) => m.stock <= m.min))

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
  gap: 1.5rem;
  padding: 1.5rem;
  flex-wrap: wrap;
}
.donut {
  width: 140px;
  height: 140px;
  border-radius: 50%;
  flex-shrink: 0;
  position: relative;
  box-shadow: var(--shadow-sm);
}
.donut::after {
  content: '';
  position: absolute;
  inset: 28px;
  background: var(--surface);
  border-radius: 50%;
}
.donut-legend { flex: 1; min-width: 180px; }
.legend-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.4rem 0;
  font-size: 0.85rem;
}
.legend-row .dot { width: 12px; height: 12px; border-radius: 4px; }
.legend-name { flex: 1; }
.legend-val { font-weight: 700; color: var(--text-strong); }
</style>

<template>
  <div class="page">
    <PageHeader title="Pharmacy Reports" subtitle="Dispensing trends and pharmacy sales performance.">
      <template #actions>
        <select class="form-select" style="width:auto" v-model="range" aria-label="Report period" @change="loadData">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
        <button class="btn btn-outline" type="button" @click="loadData">
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="reports-pharmacy-reports-card-order" />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Daily Sales</h3>
          <span class="badge badge-success"><i class="bi bi-cash" aria-hidden="true"></i> {{ sales.length }} sales</span>
        </div>
        <div class="bar-chart">
          <div v-for="(bar, index) in chartData" :key="index" class="bar-wrapper">
            <div class="bar" :style="{ height: barHeight(bar) + '%' }"></div>
            <span class="bar-label">{{ labels[index] }}</span>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Top Dispensed Medicines</h3>
          <span class="badge badge-success">By quantity</span>
        </div>
        <div class="list">
          <div class="list-row" v-for="row in topMedicines" :key="row.name">
            <span>{{ row.name }}</span>
            <div class="progress"><span :style="{ width: row.pct + '%', background: row.color }"></span></div>
            <strong>{{ row.qty }}</strong>
          </div>
          <EmptyState v-if="topMedicines.length === 0" icon="bi bi-prescription2" title="No sales found" message="Sales appear once prescriptions are sold." />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { reportService } from '../../services/reportService'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { formatCurrency } from '../../utils/formatters.js'

const toast = useToast()

const range = ref('30')
const report = ref(null)

const sales = computed(() => report.value?.sales || [])

const metricCards = computed(() => {
  const r = report.value || {}
  const itemsSold = sales.value.reduce((sum, s) => sum + (s.items || []).reduce((a, i) => a + Number(i.quantity || 0), 0), 0)
  const avg = r.total_sales ? Math.round((r.total_revenue || 0) / r.total_sales) : 0
  return [
    { id: 'total-sales', label: 'Total Sales', value: String(r.total_sales ?? 0), color: 'var(--primary)', icon: 'bi bi-prescription2' },
    { id: 'revenue', label: 'Sales Revenue', value: formatCurrency(r.total_revenue ?? 0), color: 'var(--success)', icon: 'bi bi-cash-stack' },
    { id: 'items-sold', label: 'Items Sold', value: String(itemsSold), color: 'var(--warning)', icon: 'bi bi-box-seam' },
    { id: 'avg-sale', label: 'Avg. Sale', value: formatCurrency(avg), color: 'var(--purple)', icon: 'bi bi-receipt' },
  ]
})

const daily = computed(() => {
  const map = {}
  sales.value.forEach((s) => {
    const day = String(s.created_at || '').slice(0, 10)
    if (!day) return
    if (!map[day]) map[day] = { date: day, total: 0, count: 0 }
    map[day].total += Number(s.total || 0)
    map[day].count += 1
  })
  return Object.values(map)
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(-7)
})

const labels = computed(() => daily.value.map((d) => d.date.slice(5)))
const chartData = computed(() => daily.value)

function barHeight(d) {
  const max = Math.max(1, ...chartData.value.map((x) => x.total))
  return Math.round((d.total / max) * 100)
}

const topMedicines = computed(() => {
  const counts = {}
  sales.value.forEach((s) => {
    ;(s.items || []).forEach((i) => {
      const name = i.medicine?.name || 'Medicine'
      counts[name] = (counts[name] || 0) + Number(i.quantity || 0)
    })
  })
  const rows = Object.entries(counts)
    .map(([name, qty]) => ({ name, qty }))
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 4)
  const max = Math.max(1, ...rows.map((r) => r.qty))
  const colors = ['var(--primary)', 'var(--success)', 'var(--warning)', 'var(--purple)']
  return rows.map((r, i) => ({ ...r, pct: Math.round((r.qty / max) * 100), color: colors[i] }))
})

function datesFor(rangeDays) {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - Number(rangeDays))
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}

async function loadData() {
  try {
    const res = await reportService.getSalesReport(datesFor(range.value))
    report.value = res?.data ?? res ?? null
  } catch (e) {
    toast.error(e.message)
  }
}

onMounted(loadData)
</script>

<style scoped>
.bar-chart {
  height: 190px;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  align-items: end;
  gap: 0.75rem;
  padding: 1rem 0.25rem 0;
}

.bar-wrapper {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: end;
  gap: 0.5rem;
}

.bar {
  width: 100%;
  max-width: 32px;
  border-radius: 8px 8px 0 0;
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.92), rgba(37, 99, 235, 0.45));
  min-height: 16px;
}

.bar-label { font-size: 11.5px; color: var(--text-muted); }

.list { display: flex; flex-direction: column; gap: 0.9rem; }
.list-row {
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  align-items: center;
  gap: 0.8rem;
  font-size: 13.5px;
}

.list-row strong {
  font-size: 13px;
  color: var(--text-strong);
}

.progress {
  width: 100%;
  height: 8px;
  background: var(--gray-200);
  border-radius: 999px;
  overflow: hidden;
}

.progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
}
</style>
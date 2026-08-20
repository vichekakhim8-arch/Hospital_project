<template>
  <div class="page">
    <PageHeader title="Billing Reports" subtitle="Key performance metrics, collections and revenue analysis.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="fetchAll">
          <i class="bi bi-calendar3" aria-hidden="true"></i>
          This Month
        </button>
        <button class="btn btn-primary" type="button" @click="handleGenerate">
          <i class="bi bi-file-earmark-bar-graph" aria-hidden="true"></i>
          Generate Report
        </button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="billing-reports-card-order" />

      <div class="split-2">
        <div class="card">
          <div class="card-head">
            <div><h3>Collection Rate</h3><div class="sub">Share of invoiced amount collected</div></div>
            <span class="chip success">{{ collectionRate }}%</span>
          </div>
          <div class="ring-wrap">
            <div class="ring-chart" :style="ringStyle" role="img" :aria-label="`Collection rate ${collectionRate}%`">
              <div class="ring-inner">
                <strong>{{ collectionRate }}%</strong>
                <small>Collected</small>
              </div>
            </div>
          </div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Monthly Revenue</h3><div class="sub">Billings by month</div></div>
            <span class="chip warning">{{ trend >= 0 ? '+' + trend : trend }}%</span>
          </div>
          <div v-if="monthlyRevenue.length" class="mini-chart">
            <div v-for="item in monthlyRevenue" :key="item.label" class="bar-group">
              <span class="bar" :style="{ height: item.value + '%' }" aria-hidden="true"></span>
              <small>{{ item.label }}</small>
            </div>
          </div>
          <div v-else class="empty-pad"><EmptyState icon="bi bi-graph-up" title="No revenue data" message="Revenue by month will appear here." /></div>
        </div>
      </div>

      <div class="card mt-3">
        <div class="card-head">
          <div><h3>Department Performance</h3><div class="sub">Collection efficiency by department</div></div>
        </div>
        <div v-if="departmentRows.length" class="report-list">
          <div class="report-row" v-for="row in departmentRows" :key="row.name">
            <div class="report-name">
              <span>{{ row.name }}</span>
              <small>{{ row.patients }} patients</small>
            </div>
            <div class="report-bar"><span :style="{ width: row.value + '%', background: row.color }" aria-hidden="true"></span></div>
            <div class="report-value">{{ row.value }}%</div>
          </div>
        </div>
        <div v-else class="empty-pad"><EmptyState icon="bi bi-building" title="No department data" message="Department performance will appear once invoicing is recorded." /></div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { formatCurrency, toNumber } from '../../utils/formatters.js'
import { getRevenueReport } from '../../services/billingService'
import { getInvoices, getPayments } from '../../services/billingService'

const toast = useToast()

const loading = ref(false)
const error = ref('')
const report = ref({})
const invoices = ref([])
const payments = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    const res = await getRevenueReport()
    report.value = res?.data ?? res ?? {}
    invoices.value = toList(report.value.invoices ?? (await getInvoices()))
    payments.value = toList(report.value.payments ?? (await getPayments()))
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const totalInvoiced = computed(() => invoices.value.reduce((s, i) => s + toNumber(i.amount ?? i.total), 0))
const totalCollected = computed(() => payments.value.reduce((s, p) => s + toNumber(p.amount ?? p.total), 0))
const outstandingAmt = computed(() => invoices.value.filter((i) => !['paid', 'completed'].includes(String(i.status).toLowerCase())).reduce((s, i) => s + toNumber(i.amount ?? i.total), 0))
const now = new Date()
const paidThisMonth = computed(() =>
  payments.value
    .filter((p) => {
      const d = p.date || p.created_at ? new Date(p.date || p.created_at) : null
      return d && !isNaN(d) && d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
    })
    .reduce((s, p) => s + toNumber(p.amount ?? p.total), 0)
)

const collectionRate = computed(() => {
  if (report.value.collection_rate) return Math.round(toNumber(report.value.collection_rate) * 100) / 100
  if (!totalInvoiced.value) return 0
  return Math.round((totalCollected.value / totalInvoiced.value) * 10000) / 100
})

const metricCards = computed(() => [
  { id: 'annual-revenue', label: 'Annual Revenue', value: totalInvoiced.value ? formatCurrency(totalInvoiced.value) : '—', icon: 'bi bi-graph-up-arrow', color: 'var(--primary)' },
  { id: 'outstanding', label: 'Outstanding', value: outstandingAmt.value ? formatCurrency(outstandingAmt.value) : '—', icon: 'bi bi-exclamation-circle', color: 'var(--warning)' },
  { id: 'paid-month', label: 'Paid This Month', value: paidThisMonth.value ? formatCurrency(paidThisMonth.value) : '—', icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'collected', label: 'Total Collected', value: totalCollected.value ? formatCurrency(totalCollected.value) : '—', icon: 'bi bi-cash-coin', color: 'var(--teal)' },
])

const ringStyle = computed(() => ({
  background: `conic-gradient(var(--primary) 0 ${collectionRate.value}%, var(--gray-200) ${collectionRate.value}% 100%)`,
}))

const monthlyRevenue = computed(() => {
  const months = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleString('en-US', { month: 'short' }), value: 0 })
  }
  invoices.value.forEach((inv) => {
    const d = inv.date ? new Date(inv.date) : null
    if (!d || isNaN(d)) return
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const m = months.find((x) => x.key === key)
    if (m) m.value += toNumber(inv.amount ?? inv.total)
  })
  const max = Math.max(1, ...months.map((m) => m.value))
  return months.filter((m) => m.value > 0).map((m) => ({ label: m.label, value: Math.round((m.value / max) * 100) }))
})

const trend = computed(() => {
  const vals = monthlyRevenue.value.map((m) => m.value)
  if (vals.length < 2) return 0
  return vals[vals.length - 1] - vals[vals.length - 2]
})

const departmentRows = computed(() => {
  const map = {}
  invoices.value.forEach((i) => {
    const name = i.department || 'General'
    map[name] = map[name] || { name, invoiced: 0, collected: 0, patients: 0 }
    map[name].invoiced += toNumber(i.amount ?? i.total)
    map[name].collected += String(i.status).toLowerCase() === 'paid' ? toNumber(i.amount ?? i.total) : 0
    map[name].patients++
  })
  const colors = ['var(--primary)', 'var(--success)', 'var(--warning)', '#7c3aed']
  return Object.values(map).map((d, idx) => ({
    ...d,
    color: colors[idx % colors.length],
    value: d.invoiced ? Math.round((d.collected / d.invoiced) * 100) : 0,
  }))
})

const handleGenerate = () => window.print()
</script>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 700;
}

.chip.success {
  background: var(--success-soft);
  color: var(--success-dark);
}

.chip.warning {
  background: var(--warning-soft);
  color: var(--warning-dark);
}

.ring-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
  padding: 1rem 1.25rem 1.25rem;
}

.ring-chart {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background var(--transition);
}

.ring-inner {
  width: 104px;
  height: 104px;
  background: var(--surface);
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.ring-inner strong {
  font-size: 22px;
  color: var(--text-strong);
}

.ring-inner small {
  color: var(--text-muted);
  font-size: 12px;
}

.mini-chart {
  height: 200px;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  align-items: end;
  gap: 0.7rem;
  padding: 1rem 1.25rem 0.35rem;
}

.bar-group {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: end;
  gap: 0.45rem;
}

.bar {
  width: 100%;
  max-width: 28px;
  border-radius: 8px 8px 0 0;
  background: linear-gradient(180deg, rgba(2, 132, 199, 0.9), rgba(2, 132, 199, 0.45));
  min-height: 16px;
}

.bar-group small {
  font-size: 11px;
  color: var(--text-muted);
}

.report-list {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1.1rem 1.25rem 1.25rem;
}

.report-row {
  display: grid;
  grid-template-columns: minmax(120px, 1.1fr) minmax(180px, 2fr) auto;
  align-items: center;
  gap: 0.8rem;
}

.report-name {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.report-name span {
  font-weight: 700;
  color: var(--text-strong);
  font-size: 13.5px;
}

.report-name small {
  color: var(--text-muted);
  font-size: 12px;
}

.report-bar {
  width: 100%;
  height: 8px;
  background: var(--gray-100);
  border-radius: 999px;
  overflow: hidden;
}

.report-bar span {
  display: block;
  height: 100%;
  border-radius: inherit;
}

.report-value {
  font-weight: 700;
  color: var(--text-strong);
  font-size: 13.5px;
}

.empty-pad {
  padding: 1rem 1.25rem 1.25rem;
}

@media (max-width: 820px) {
  .report-row {
    grid-template-columns: 1fr;
  }
}
</style>
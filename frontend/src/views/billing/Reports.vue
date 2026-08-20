<template>
  <div class="page">
    <PageHeader title="Billing Reports" subtitle="Key performance metrics, collections and revenue analysis.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="applyRange(30)">
          <i class="bi bi-calendar3" aria-hidden="true"></i>
          Last 30 Days
        </button>
        <button class="btn btn-primary" type="button" @click="regenerate">
          <i class="bi bi-file-earmark-bar-graph" aria-hidden="true"></i>
          Generate Report
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="billing-reports-card-order" />

    <div class="split-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Collection Rate</h3><div class="sub">Share of invoiced amount collected</div></div>
          <span class="chip success">{{ collectionRate }}%</span>
        </div>
        <LoadingState v-if="loading" text="Loading report…" />
        <div v-else class="ring-wrap">
          <div class="ring-chart" role="img" :aria-label="`Collection rate ${collectionRate}%`">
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
        </div>
        <LoadingState v-if="loading" text="Loading revenue…" />
        <div v-else-if="monthlyRevenue.length" class="mini-chart">
          <div v-for="item in monthlyRevenue" :key="item.label" class="bar-group">
            <span class="bar" :style="{ height: item.value + '%' }" aria-hidden="true"></span>
            <small>{{ item.label }}</small>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-graph-up" title="No revenue data" message="Create invoices to see revenue trends." />
      </div>
    </div>

    <div class="card mt-3">
      <div class="card-head">
        <div><h3>Invoice Breakdown</h3><div class="sub">Per-invoice collection within the selected period</div></div>
      </div>
      <LoadingState v-if="loading" text="Loading invoices…" />
      <div v-else-if="invoiceRows.length" class="report-list">
        <div class="report-row" v-for="row in invoiceRows" :key="row.id">
          <div class="report-name">
            <span>{{ row.name }}</span>
            <small>{{ row.patient }}</small>
          </div>
          <div class="report-bar">
            <span :style="{ width: row.value + '%', background: row.color }" aria-hidden="true"></span>
          </div>
          <div class="report-value">{{ formatCurrency(row.paid) }} / {{ formatCurrency(row.total) }}</div>
        </div>
      </div>
      <EmptyState v-else icon="bi bi-receipt" title="No invoices in period" message="Adjust the period or create invoices first." />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useBillingStore } from '../../stores/billingStore'
import { formatCurrency } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()
const billingStore = useBillingStore()

const loading = ref(false)

const report = computed(() => billingStore.revenueReport)

const collectionRate = computed(() => {
  const billed = report.value?.billing_total ?? 0
  if (!billed) return 0
  return Math.round(((report.value.billing_revenue ?? 0) / billed) * 100)
})

const metricCards = computed(() => {
  const r = report.value
  return [
    { id: 'billing-revenue', label: 'Billing Revenue', value: formatCurrency(r?.billing_revenue ?? 0), color: 'var(--primary)', icon: 'bi bi-receipt' },
    { id: 'pharmacy-revenue', label: 'Pharmacy Revenue', value: formatCurrency(r?.pharmacy_revenue ?? 0), color: 'var(--success)', icon: 'bi bi-capsule' },
    { id: 'total-revenue', label: 'Total Revenue', value: formatCurrency(r?.total_revenue ?? 0), color: 'var(--purple)', icon: 'bi bi-graph-up-arrow' },
    { id: 'invoices', label: 'Invoices', value: r?.invoice_count ?? 0, color: 'var(--warning)', icon: 'bi bi-file-earmark-text' },
  ]
})

const monthlyRevenue = computed(() => {
  const list = report.value?.invoices ?? []
  const months = new Map()
  for (const inv of list) {
    const d = new Date(inv.invoice_date)
    if (isNaN(d)) continue
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    const entry = months.get(key) ?? { label, value: 0 }
    entry.value += Number(inv.total ?? 0)
    months.set(key, entry)
  }
  const max = Math.max(1, ...[...months.values()].map((m) => m.value))
  return [...months.values()].map((m) => ({ ...m, value: Math.max(4, Math.round((m.value / max) * 100)) }))
})

const invoiceRows = computed(() =>
  (report.value?.invoices ?? [])
    .slice()
    .sort((a, b) => (Number(b.total) || 0) - (Number(a.total) || 0))
    .slice(0, 8)
    .map((inv) => {
      const total = Number(inv.total) || 0
      const paid = Number(inv.amount_paid) || 0
      const max = Math.max(1, ...[...(report.value?.invoices ?? [])].map((i) => Number(i.total) || 0))
      return {
        id: inv.id,
        name: inv.invoice_number || `#INV-${inv.id}`,
        patient: inv.patient?.name || '—',
        paid,
        total,
        value: Math.round((total / max) * 100),
        color: inv.status === 'paid' ? 'var(--success)' : 'var(--primary)',
      }
    })
)

const load = async () => {
  loading.value = true
  try {
    await billingStore.fetchRevenueReport()
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

const applyRange = async (days) => {
  loading.value = true
  try {
    const to = new Date().toISOString().slice(0, 10)
    const from = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10)
    await billingStore.fetchRevenueReport({ from, to })
    toast.success(`Showing report for the last ${days} days`)
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

const regenerate = async () => {
  toast.info('Report is being generated…')
  await load()
}

onMounted(load)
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
  background: conic-gradient(var(--primary) 0 92.4%, var(--gray-200) 92.4% 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ring-inner {
  width: 104px;
  height: 104px;
  background: white;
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
  grid-template-columns: repeat(auto-fit, minmax(32px, 1fr));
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
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.9), rgba(37, 99, 235, 0.45));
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

@media (max-width: 820px) {
  .report-row {
    grid-template-columns: 1fr;
  }
}
</style>
<template>
  <div class="page">
    <PageHeader title="Billing Reports" subtitle="Key performance metrics, collections and revenue analysis.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="toast.info('Showing reports for this month')">
          <i class="bi bi-calendar3" aria-hidden="true"></i>
          This Month
        </button>
        <button class="btn btn-primary" type="button" @click="toast.info('Report generation is being prepared…')">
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
          <span class="chip success">92.4%</span>
        </div>
        <div class="ring-wrap">
          <div class="ring-chart" role="img" aria-label="Collection rate 92.4%">
            <div class="ring-inner">
              <strong>92.4%</strong>
              <small>Collected</small>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Monthly Revenue</h3><div class="sub">Billings by month</div></div>
          <span class="chip warning">+8.1%</span>
        </div>
        <div class="mini-chart">
          <div v-for="item in monthlyRevenue" :key="item.label" class="bar-group">
            <span class="bar" :style="{ height: item.value + '%' }" aria-hidden="true"></span>
            <small>{{ item.label }}</small>
          </div>
        </div>
      </div>
    </div>

    <div class="card mt-3">
      <div class="card-head">
        <div><h3>Department Performance</h3><div class="sub">Collection efficiency by department</div></div>
      </div>
      <div class="report-list">
        <div class="report-row" v-for="row in departments" :key="row.name">
          <div class="report-name">
            <span>{{ row.name }}</span>
            <small>{{ row.patients }} patients</small>
          </div>
          <div class="report-bar"><span :style="{ width: row.value + '%', background: row.color }" aria-hidden="true"></span></div>
          <div class="report-value">{{ row.value }}%</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'

const toast = useToast()

const summary = ref([
  { label: 'Annual Revenue', value: '$518K', color: 'var(--primary)', icon: 'bi bi-graph-up-arrow' },
  { label: 'Outstanding', value: '$24.6K', color: 'var(--warning)', icon: 'bi bi-exclamation-circle' },
  { label: 'Paid This Month', value: '$39.8K', color: 'var(--success)', icon: 'bi bi-check2-circle' },
  { label: 'Refund Rate', value: '2.9%', color: 'var(--danger)', icon: 'bi bi-arrow-counterclockwise' },
])

const metricCards = computed(() =>
  summary.value.map((item) => ({
    id: item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    label: item.label,
    value: item.value,
    icon: item.icon,
    color: item.color,
  }))
)

const monthlyRevenue = ref([
  { label: 'Jan', value: 55 },
  { label: 'Feb', value: 62 },
  { label: 'Mar', value: 59 },
  { label: 'Apr', value: 73 },
  { label: 'May', value: 78 },
  { label: 'Jun', value: 86 },
  { label: 'Jul', value: 92 },
])

const departments = ref([
  { name: 'Cardiology', patients: 142, value: 96, color: 'var(--primary)' },
  { name: 'Neurology', patients: 118, value: 82, color: 'var(--success)' },
  { name: 'Orthopedics', patients: 96, value: 76, color: 'var(--warning)' },
  { name: 'Pediatrics', patients: 88, value: 72, color: '#8b5cf6' },
])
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
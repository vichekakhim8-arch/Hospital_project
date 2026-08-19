<template>
  <div class="page">
    <PageHeader title="Patient Reports" subtitle="Demographic insights, care usage and patient engagement indicators.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleFilter">
          <i class="bi bi-funnel" aria-hidden="true"></i>
          Filter
        </button>
        <button class="btn btn-primary" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="reports-patient-reports-card-order" />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Patient Demographics</h3>
          <span class="badge badge-success"><i class="bi bi-arrow-up" aria-hidden="true"></i> +11%</span>
        </div>
        <div class="donut-wrap">
          <div class="donut-chart">
            <div class="donut-inner">
              <strong>64%</strong>
              <small>Adults</small>
            </div>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Care Utilization</h3>
          <span class="badge badge-info">Live</span>
        </div>
        <div class="list">
          <div class="list-row" v-for="row in usage" :key="row.label">
            <span>{{ row.label }}</span>
            <div class="progress"><span :style="{ width: row.value + '%', background: row.color }"></span></div>
            <strong>{{ row.value }}%</strong>
          </div>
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

const stats = ref([
  { label: 'Active Patients', value: '12,430', color: 'var(--primary)', icon: 'bi bi-people-fill' },
  { label: 'New Visits', value: '1,680', color: 'var(--success)', icon: 'bi bi-person-plus' },
  { label: 'Follow-ups', value: '940', color: 'var(--warning)', icon: 'bi bi-calendar-check' },
  { label: 'Satisfaction', value: '96.4%', color: 'var(--purple)', icon: 'bi bi-emoji-smile' },
])

const metricCards = computed(() =>
  stats.value.map((item) => ({
    id: item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    label: item.label,
    value: item.value,
    icon: item.icon,
    color: item.color,
  }))
)

const usage = ref([
  { label: 'Outpatient', value: 82, color: 'var(--primary)' },
  { label: 'Emergency', value: 64, color: 'var(--warning)' },
  { label: 'Inpatient', value: 58, color: 'var(--success)' },
  { label: 'Telehealth', value: 38, color: 'var(--purple)' },
])

const handleExport = () => {
  toast.info('Patient report export is being prepared…')
}

const handleFilter = () => {
  toast.info('Filter options are opening\u2026')
}
</script>

<style scoped>
.donut-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.donut-chart {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  background: conic-gradient(var(--primary) 0 64%, var(--warning) 64% 84%, var(--gray-200) 84% 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.donut-inner {
  width: 106px;
  height: 106px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.donut-inner strong { font-size: 22px; color: var(--text-strong); }
.donut-inner small { color: var(--text-muted); font-size: 12px; }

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

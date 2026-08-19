<template>
  <div class="page">
    <PageHeader title="Pharmacy Reports" subtitle="Stock movement, dispensing trends and pharmacy performance.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="onPeriod">
          <i class="bi bi-calendar3" aria-hidden="true"></i>
          This Month
        </button>
        <button class="btn btn-primary" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="reports-pharmacy-reports-card-order" />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Medication Dispense</h3>
          <span class="badge badge-success"><i class="bi bi-arrow-up" aria-hidden="true"></i> +16.1%</span>
        </div>
        <div class="bar-chart">
          <div v-for="(bar, index) in chartData" :key="index" class="bar-wrapper">
            <div class="bar" :style="{ height: bar + '%' }"></div>
            <span class="bar-label">{{ labels[index] }}</span>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Stock Status</h3>
          <span class="badge badge-success">Healthy</span>
        </div>
        <div class="list">
          <div class="list-row" v-for="row in stock" :key="row.label">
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
  { label: 'Dispensed', value: '3,420', color: 'var(--primary)', icon: 'bi bi-prescription2' },
  { label: 'Inventory Value', value: '$84.6K', color: 'var(--success)', icon: 'bi bi-box-seam' },
  { label: 'Low Stock', value: '18', color: 'var(--warning)', icon: 'bi bi-exclamation-circle' },
  { label: 'Returns', value: '6.8%', color: 'var(--purple)', icon: 'bi bi-arrow-counterclockwise' },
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

const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const chartData = [42, 55, 58, 62, 72, 74, 86, 94]

const stock = ref([
  { label: 'Critical', value: 18, color: 'var(--danger)' },
  { label: 'Low', value: 34, color: 'var(--warning)' },
  { label: 'Adequate', value: 72, color: 'var(--success)' },
  { label: 'Optimal', value: 89, color: 'var(--primary)' },
])

const handleExport = () => {
  toast.info('Pharmacy report export is being prepared…')
}

const onPeriod = () => {
  toast.info('Showing this month\u2019s report')
}
</script>

<style scoped>
.bar-chart {
  height: 190px;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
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

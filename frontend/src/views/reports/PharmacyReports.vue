<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Pharmacy Reports</h1>
        <p class="page-subtitle">Stock movement, dispensing trends and pharmacy performance.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-calendar3"></i> This Month</button>
        <button class="btn btn-primary"><i class="bi bi-download"></i> Export</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card" v-for="item in stats" :key="item.label">
        <div class="stat-icon" :style="{ background: item.color }">
          <i :class="item.icon"></i>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ item.value }}</span>
          <span class="stat-label">{{ item.label }}</span>
        </div>
      </div>
    </div>

    <div class="content-grid two-col">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Medication Dispense</h3>
          <span class="chip success">+16.1%</span>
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
          <span class="chip neutral">Healthy</span>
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
import { ref } from 'vue'

const stats = ref([
  { label: 'Dispensed', value: '3,420', color: 'var(--primary)', icon: 'bi bi-prescription2' },
  { label: 'Inventory Value', value: '$84.6K', color: 'var(--success)', icon: 'bi bi-box-seam' },
  { label: 'Low Stock', value: '18', color: 'var(--warning)', icon: 'bi bi-exclamation-circle' },
  { label: 'Returns', value: '6.8%', color: 'var(--purple)', icon: 'bi bi-arrow-counterclockwise' },
])

const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const chartData = [42, 55, 58, 62, 72, 74, 86, 94]

const stock = ref([
  { label: 'Critical', value: 18, color: 'var(--danger)' },
  { label: 'Low', value: 34, color: 'var(--warning)' },
  { label: 'Adequate', value: 72, color: 'var(--success)' },
  { label: 'Optimal', value: 89, color: 'var(--primary)' },
])
</script>

<style scoped>
.page { padding-bottom: 1.5rem; }

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  padding: 1rem 1.1rem;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.15rem;
}

.stat-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.stat-value {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--text-strong);
}

.stat-label {
  font-size: 0.75rem;
  color: var(--text-muted);
}

.content-grid {
  display: grid;
  gap: 1.25rem;
}

.two-col { grid-template-columns: repeat(2, minmax(0, 1fr)); }

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.card-pad { padding: 1.25rem; }

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.card-head.compact { margin-bottom: 1.1rem; }

.card-head h3 { margin: 0; font-size: 1.04rem; font-weight: 700; }

.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
}

.chip.success { background: rgba(16, 185, 129, 0.12); color: var(--success); }
.chip.neutral { background: rgba(42, 125, 225, 0.12); color: var(--primary); }

.bar-chart {
  height: 210px;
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
  border-radius: 12px 12px 0 0;
  background: linear-gradient(180deg, rgba(42, 125, 225, 0.92), rgba(42, 125, 225, 0.45));
  min-height: 18px;
}

.bar-label { font-size: 0.7rem; color: var(--text-muted); }

.list { display: flex; flex-direction: column; gap: 1rem; }
.list-row {
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  align-items: center;
  gap: 0.8rem;
}

.progress {
  width: 100%;
  height: 9px;
  background: var(--gray-200);
  border-radius: 999px;
  overflow: hidden;
}

.progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
}

@media (max-width: 780px) {
  .two-col { grid-template-columns: 1fr; }
}

@media (max-width: 620px) {
  .page-header {
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .list-row { grid-template-columns: 1fr; }
}
</style>

<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Patient Reports</h1>
        <p class="page-subtitle">Demographic insights, care usage and patient engagement indicators.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-funnel"></i> Filter</button>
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
          <h3>Patient Demographics</h3>
          <span class="chip success">+11%</span>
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
          <span class="chip neutral">Live</span>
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
import { ref } from 'vue'

const stats = ref([
  { label: 'Active Patients', value: '12,430', color: 'var(--primary)', icon: 'bi bi-people-fill' },
  { label: 'New Visits', value: '1,680', color: 'var(--success)', icon: 'bi bi-person-plus' },
  { label: 'Follow-ups', value: '940', color: 'var(--warning)', icon: 'bi bi-calendar-check' },
  { label: 'Satisfaction', value: '96.4%', color: 'var(--purple)', icon: 'bi bi-emoji-smile' },
])

const usage = ref([
  { label: 'Outpatient', value: 82, color: 'var(--primary)' },
  { label: 'Emergency', value: 64, color: 'var(--warning)' },
  { label: 'Inpatient', value: 58, color: 'var(--success)' },
  { label: 'Telehealth', value: 38, color: 'var(--purple)' },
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

.card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.card-pad { padding: 1.25rem; }

.content-grid {
  display: grid;
  gap: 1.25rem;
}

.two-col { grid-template-columns: repeat(2, minmax(0, 1fr)); }

.card-head { display: flex; align-items: center; justify-content: space-between; gap: 1rem; margin-bottom: 1rem; }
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

.donut-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 220px;
}

.donut-chart {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: conic-gradient(var(--primary) 0 64%, var(--warning) 64% 84%, var(--gray-200) 84% 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.donut-inner {
  width: 118px;
  height: 118px;
  border-radius: 50%;
  background: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.donut-inner strong { font-size: 1.5rem; color: var(--text-strong); }
.donut-inner small { color: var(--text-muted); }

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

@media (max-width: 800px) {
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

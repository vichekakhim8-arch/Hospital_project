<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Billing Reports</h1>
        <p class="page-subtitle">Key performance metrics, collections and revenue analysis.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-calendar3"></i> This Month
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-file-earmark-bar-graph"></i> Generate Report
        </button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card" v-for="item in summary" :key="item.label">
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
      <div class="card">
        <div class="card-header">
          <h3>Collection Rate</h3>
          <span class="chip success">92.4%</span>
        </div>
        <div class="ring-wrap">
          <div class="ring-chart">
            <div class="ring-inner">
              <strong>92.4%</strong>
              <small>Collected</small>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Monthly Revenue</h3>
          <span class="chip warning">+8.1%</span>
        </div>
        <div class="mini-chart">
          <div v-for="item in monthlyRevenue" :key="item.label" class="bar-group">
            <span class="bar" :style="{ height: item.value + '%' }"></span>
            <small>{{ item.label }}</small>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>Department Performance</h3>
      </div>
      <div class="report-list">
        <div class="report-row" v-for="row in departments" :key="row.name">
          <div class="report-name">
            <span>{{ row.name }}</span>
            <small>{{ row.patients }} patients</small>
          </div>
          <div class="report-bar"><span :style="{ width: row.value + '%', background: row.color }"></span></div>
          <div class="report-value">{{ row.value }}%</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const summary = ref([
  { label: 'Annual Revenue', value: '$518K', color: 'var(--primary)', icon: 'bi bi-graph-up-arrow' },
  { label: 'Outstanding', value: '$24.6K', color: 'var(--warning)', icon: 'bi bi-exclamation-circle' },
  { label: 'Paid This Month', value: '$39.8K', color: 'var(--success)', icon: 'bi bi-check2-circle' },
  { label: 'Refund Rate', value: '2.9%', color: 'var(--danger)', icon: 'bi bi-arrow-counterclockwise' },
])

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
.page {
  padding-bottom: 1.5rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.page-heading {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.page-title {
  margin: 0;
  font-size: clamp(1.6rem, 2vw, 2.2rem);
  font-weight: 800;
  color: var(--gray-900);
}

.page-subtitle {
  margin: 0;
  color: var(--gray-500);
  font-size: 0.96rem;
}

.page-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.stat-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  margin-bottom: 1.5rem;
}

.stat-card {
  background: var(--surface);
  border: 1px solid var(--gray-200);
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
  font-size: 1.3rem;
  font-weight: 800;
  color: var(--gray-900);
}

.stat-label {
  font-size: 0.78rem;
  color: var(--gray-500);
}

.content-grid {
  display: grid;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.two-col {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.card {
  background: var(--surface);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  padding: 1.25rem;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.card-header h3 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--gray-900);
}

.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
}

.chip.success {
  background: rgba(16, 185, 129, 0.1);
  color: var(--success);
}

.chip.warning {
  background: rgba(245, 158, 11, 0.12);
  color: var(--warning);
}

.ring-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 230px;
}

.ring-chart {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: conic-gradient(var(--primary) 0 92.4%, var(--gray-200) 92.4% 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ring-inner {
  width: 118px;
  height: 118px;
  background: white;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.ring-inner strong {
  font-size: 1.5rem;
  color: var(--gray-900);
}

.ring-inner small {
  color: var(--gray-500);
}

.mini-chart {
  height: 220px;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  align-items: end;
  gap: 0.8rem;
  padding: 1rem 0.25rem 0.35rem;
}

.bar-group {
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
  border-radius: 10px 10px 0 0;
  background: linear-gradient(180deg, rgba(42, 125, 225, 0.9), rgba(42, 125, 225, 0.45));
  min-height: 18px;
}

.bar-group small {
  font-size: 0.7rem;
  color: var(--gray-500);
}

.report-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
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
  gap: 0.15rem;
}

.report-name span {
  font-weight: 700;
  color: var(--gray-900);
}

.report-name small {
  color: var(--gray-500);
}

.report-bar {
  width: 100%;
  height: 10px;
  background: var(--gray-200);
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
  color: var(--gray-900);
}

@media (max-width: 820px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .two-col,
  .report-row {
    grid-template-columns: 1fr;
  }
}
</style>

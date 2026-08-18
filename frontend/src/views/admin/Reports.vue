<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Reports</h1>
        <p class="page-subtitle">Hospital operations, patient outcomes, and financial performance.</p>
      </div>
      <div class="page-actions">
        <select class="form-select" aria-label="Report filter">
          <option>This Month</option>
          <option>This Quarter</option>
          <option>This Year</option>
        </select>
        <button class="btn btn-primary"><i class="bi bi-download"></i> Export</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card" v-for="stat in stats" :key="stat.label">
        <div class="stat-icon" :style="{ background: stat.color }">
          <i :class="stat.icon"></i>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
          <span class="stat-change" :class="stat.trend > 0 ? 'positive' : 'negative'">
            <i :class="stat.trend > 0 ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i>
            {{ Math.abs(stat.trend) }}%
          </span>
        </div>
      </div>
    </div>

    <div class="content-grid two-col">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Revenue Trend</h3>
          <span class="chip success">+14.2%</span>
        </div>
        <div class="bar-chart">
          <div v-for="(bar, index) in trend" :key="index" class="bar-wrapper">
            <div class="bar" :style="{ height: bar + '%' }"></div>
            <span class="bar-label">{{ labels[index] }}</span>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Department Utilization</h3>
          <span class="chip neutral">Live</span>
        </div>
        <div class="department-list">
          <div v-for="dept in departments" :key="dept.name" class="department-item">
            <span class="dept-name">{{ dept.name }}</span>
            <div class="dept-bar-track">
              <div class="dept-bar" :style="{ width: dept.value + '%', background: dept.color }"></div>
            </div>
            <span class="dept-value">{{ dept.value }}%</span>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-pad">
      <div class="card-head compact">
        <h3>Quick Reports</h3>
        <span class="sub">Generate executive summaries</span>
      </div>

      <div class="report-grid">
        <button class="report-card" type="button">
          <i class="bi bi-people-fill"></i>
          <span class="report-title">Patient Report</span>
          <small>Demographics & visit analytics</small>
        </button>
        <button class="report-card" type="button">
          <i class="bi bi-cash-stack"></i>
          <span class="report-title">Financial Report</span>
          <small>Revenue, invoices & collections</small>
        </button>
        <button class="report-card" type="button">
          <i class="bi bi-capsule"></i>
          <span class="report-title">Pharmacy Report</span>
          <small>Inventory, sales & restocks</small>
        </button>
        <button class="report-card" type="button">
          <i class="bi bi-clipboard2-pulse"></i>
          <span class="report-title">Clinical Report</span>
          <small>Outcomes & department metrics</small>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const trend = [46, 58, 52, 66, 71, 80, 74, 92]

const stats = ref([
  { label: 'Patient Visits', value: '4,120', color: 'var(--primary)', icon: 'bi bi-people-fill', trend: 8 },
  { label: 'Revenue', value: '$412K', color: 'var(--success)', icon: 'bi bi-currency-dollar', trend: 15 },
  { label: 'Bed Occupancy', value: '78%', color: 'var(--warning)', icon: 'bi bi-hospital', trend: 6 },
  { label: 'Satisfaction', value: '96%', color: 'var(--purple)', icon: 'bi bi-activity', trend: 4 },
])

const departments = ref([
  { name: 'Cardiology', value: 88, color: '#2a7de1' },
  { name: 'Neurology', value: 74, color: '#8b5cf6' },
  { name: 'Orthopedics', value: 69, color: '#10b981' },
  { name: 'Pediatrics', value: 91, color: '#f59e0b' },
  { name: 'Oncology', value: 76, color: '#ef4444' },
])
</script>

<style scoped>
.page {
  padding-bottom: 1.5rem;
}

.stat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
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
  gap: 0.9rem;
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.2rem;
}

.stat-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.stat-value {
  font-size: 1.4rem;
  font-weight: 800;
  color: var(--text-strong);
}

.stat-label {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.stat-change {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.7rem;
  font-weight: 700;
}

.stat-change.positive {
  color: var(--success);
}

.stat-change.negative {
  color: var(--danger);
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
  border: 1px solid var(--border);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

.card-pad {
  padding: 1.25rem;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.card-head.compact {
  margin-bottom: 1.1rem;
}

.card-head h3 {
  margin: 0;
  font-size: 1.04rem;
  font-weight: 700;
  color: var(--text-strong);
}

.sub {
  color: var(--text-muted);
  font-size: 0.76rem;
  font-weight: 600;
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
  background: rgba(16, 185, 129, 0.12);
  color: var(--success);
}

.chip.neutral {
  background: rgba(42, 125, 225, 0.12);
  color: var(--primary);
}

.bar-chart {
  height: 210px;
  display: grid;
  grid-template-columns: repeat(8, minmax(0, 1fr));
  align-items: end;
  gap: 0.75rem;
  padding: 1rem 0.25rem 0.1rem;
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
  background: linear-gradient(180deg, rgba(42, 125, 225, 0.9), rgba(42, 125, 225, 0.45));
  min-height: 18px;
}

.bar-label {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.department-list {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.department-item {
  display: grid;
  grid-template-columns: 110px 1fr auto;
  align-items: center;
  gap: 0.8rem;
}

.dept-name {
  font-size: 0.83rem;
  font-weight: 600;
  color: var(--text-strong);
}

.dept-bar-track {
  width: 100%;
  height: 9px;
  border-radius: 999px;
  overflow: hidden;
  background: var(--gray-200);
}

.dept-bar {
  height: 100%;
  border-radius: inherit;
}

.dept-value {
  min-width: 40px;
  text-align: right;
  font-weight: 700;
  color: var(--text-strong);
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.report-card {
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  background: linear-gradient(180deg, var(--surface), var(--gray-50));
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  text-align: left;
  cursor: pointer;
  transition: all var(--transition);
}

.report-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-card);
  border-color: var(--primary-soft);
}

.report-card i {
  font-size: 1.4rem;
  color: var(--primary);
}

.report-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-strong);
}

.report-card small {
  color: var(--text-muted);
  line-height: 1.5;
}

.form-select {
  min-width: 150px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 0.65rem 0.8rem;
  color: var(--text-strong);
  font-family: inherit;
}

@media (max-width: 980px) {
  .two-col,
  .report-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 720px) {
  .page-header {
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
    justify-content: flex-start;
  }

  .two-col,
  .report-grid,
  .department-item {
    grid-template-columns: 1fr;
  }

  .dept-name,
  .dept-value {
    text-align: left;
  }
}
</style>


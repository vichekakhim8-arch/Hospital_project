<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Reports Dashboard</h1>
        <p class="page-subtitle">Operational view of patient care, quality and performance.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-calendar3"></i> This Month</button>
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
          <span class="stat-change" :class="stat.up ? 'positive' : 'negative'">
            <i :class="stat.up ? 'bi bi-arrow-up' : 'bi bi-arrow-down'"></i>
            {{ stat.change }}%
          </span>
        </div>
      </div>
    </div>

    <div class="content-grid two-col">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Performance Trend</h3>
          <span class="chip success">+18.5%</span>
        </div>
        <div class="bar-chart">
          <div v-for="(bar, index) in chartData" :key="index" class="bar-wrapper">
            <div class="bar" :style="{ height: bar + '%' }"></div>
            <span class="bar-label">{{ chartLabels[index] }}</span>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Quality Score</h3>
          <span class="chip neutral">Updated</span>
        </div>
        <div class="ring-wrap">
          <div class="ring-chart">
            <div class="ring-inner">
              <strong>96%</strong>
              <small>Care quality</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card card-pad">
      <div class="card-head compact">
        <h3>Report Categories</h3>
        <span class="sub">Available summaries</span>
      </div>
      <div class="report-grid">
        <div class="report-card" v-for="report in reports" :key="report.title">
          <i :class="report.icon"></i>
          <span class="report-title">{{ report.title }}</span>
          <small>{{ report.desc }}</small>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const stats = ref([
  { label: 'Admissions', value: '1,284', color: 'var(--primary)', icon: 'bi bi-lungs', change: 12, up: true },
  { label: 'Discharges', value: '912', color: 'var(--success)', icon: 'bi bi-check2-circle', change: 8, up: true },
  { label: 'Emergency', value: '346', color: 'var(--warning)', icon: 'bi bi-activity', change: 5, up: true },
  { label: 'Avg. Stay', value: '3.6d', color: 'var(--purple)', icon: 'bi bi-clock-history', change: 2, up: false },
])

const chartLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']
const chartData = [42, 55, 60, 58, 74, 81, 78, 92]

const reports = ref([
  { title: 'Patient Outcomes', desc: 'Recovery cycle and treatment effectiveness', icon: 'bi bi-heart-pulse' },
  { title: 'Financial Health', desc: 'Revenue, savings and payment performance', icon: 'bi bi-currency-dollar' },
  { title: 'Inventory Flow', desc: 'Stock movement and pharmacy utilization', icon: 'bi bi-box-seam' },
  { title: 'Department Review', desc: 'Operational load by clinical unit', icon: 'bi bi-building' },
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
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--text-strong);
}

.stat-label {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.stat-change {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  font-size: 0.7rem;
  font-weight: 700;
}

.stat-change.positive { color: var(--success); }
.stat-change.negative { color: var(--danger); }

.content-grid {
  display: grid;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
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
  background: linear-gradient(180deg, rgba(42, 125, 225, 0.92), rgba(42, 125, 225, 0.45));
  min-height: 18px;
}

.bar-label {
  font-size: 0.7rem;
  color: var(--text-muted);
}

.ring-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 220px;
}

.ring-chart {
  width: 180px;
  height: 180px;
  border-radius: 50%;
  background: conic-gradient(var(--primary) 0 96%, var(--gray-200) 96% 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.ring-inner {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  background: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.ring-inner strong {
  font-size: 1.6rem;
  color: var(--text-strong);
}

.ring-inner small {
  color: var(--text-muted);
}

.report-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.report-card {
  background: linear-gradient(180deg, var(--surface), var(--gray-50));
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  transition: all var(--transition);
}

.report-card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow-card);
  border-color: var(--primary-soft);
}

.report-card i {
  color: var(--primary);
  font-size: 1.4rem;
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

@media (max-width: 860px) {
  .two-col,
  .report-grid {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 700px) {
  .page-header {
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .two-col,
  .report-grid {
    grid-template-columns: 1fr;
  }
}
</style>

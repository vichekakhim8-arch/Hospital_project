<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Medical Reports</h1>
        <p class="page-subtitle">Clinical outcomes and department performance analytics.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-filter"></i> Filter</button>
        <button class="btn btn-primary"><i class="bi bi-download"></i> Export</button>
      </div>
    </div>

    <div class="card card-pad">
      <div class="summary-grid">
        <div class="summary-box" v-for="item in summary" :key="item.label">
          <span class="summary-label">{{ item.label }}</span>
          <strong>{{ item.value }}</strong>
        </div>
      </div>
    </div>

    <div class="content-grid two-col">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Clinical Outcomes</h3>
          <span class="chip success">Stable</span>
        </div>
        <div class="list">
          <div class="list-row" v-for="row in outcomes" :key="row.label">
            <span>{{ row.label }}</span>
            <div class="progress"><span :style="{ width: row.value + '%', background: row.color }"></span></div>
            <strong>{{ row.value }}%</strong>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Top Departments</h3>
          <span class="chip neutral">Live</span>
        </div>
        <div class="dept-list">
          <div class="dept-item" v-for="dept in departments" :key="dept.name">
            <div class="dept-head">
              <span>{{ dept.name }}</span>
              <strong>{{ dept.score }}%</strong>
            </div>
            <div class="progress"><span :style="{ width: dept.score + '%', background: dept.color }"></span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const summary = ref([
  { label: 'Patients Treated', value: '2,480' },
  { label: 'Readmission', value: '4.8%' },
  { label: 'Average Recovery', value: '5.2 days' },
  { label: 'Surgery Success', value: '97.1%' },
])

const outcomes = ref([
  { label: 'Recovery Rate', value: 94, color: 'var(--primary)' },
  { label: 'Medication Adherence', value: 88, color: 'var(--success)' },
  { label: 'Follow-up Completion', value: 80, color: 'var(--warning)' },
  { label: 'Patient Safety', value: 96, color: 'var(--purple)' },
])

const departments = ref([
  { name: 'Cardiology', score: 94, color: 'var(--primary)' },
  { name: 'Neurology', score: 88, color: 'var(--success)' },
  { name: 'Pediatrics', score: 90, color: 'var(--warning)' },
  { name: 'Orthopedics', score: 82, color: 'var(--purple)' },
])
</script>

<style scoped>
.page { padding-bottom: 1.5rem; }

.summary-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.summary-box {
  background: var(--gray-50);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.summary-label {
  color: var(--text-muted);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.summary-box strong {
  color: var(--text-strong);
  font-size: 1.25rem;
}

.content-grid {
  display: grid;
  gap: 1.25rem;
  margin-top: 1.5rem;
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

.list,
.dept-list { display: flex; flex-direction: column; gap: 1rem; }

.list-row,
.dept-item { display: flex; flex-direction: column; gap: 0.5rem; }

.list-row {
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  align-items: center;
  gap: 0.8rem;
}

.progress {
  width: 100%;
  height: 9px;
  border-radius: 999px;
  background: var(--gray-200);
  overflow: hidden;
}

.progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
}

.dept-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

@media (max-width: 820px) {
  .summary-grid,
  .two-col { grid-template-columns: 1fr 1fr; }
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

  .summary-grid,
  .two-col,
  .list-row { grid-template-columns: 1fr; }
}
</style>

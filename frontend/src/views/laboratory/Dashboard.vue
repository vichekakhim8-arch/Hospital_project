<template>
  <div class="page laboratory-dashboard">
    <header class="page-header">
      <div class="page-heading">
        <p class="eyebrow">Laboratory dashboard</p>
        <h1 class="page-title">Clinical analytics</h1>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-calendar3"></i>
          Today
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-plus-lg"></i>
          New request
        </button>
      </div>
    </header>

    <section class="stats-grid">
      <div v-for="stat in stats" :key="stat.label" class="stat-card card card-hover">
        <div class="stat-icon" :style="{ background: stat.color }">
          <i :class="stat.icon"></i>
        </div>
        <div class="stat-body">
          <strong>{{ stat.value }}</strong>
          <span>{{ stat.label }}</span>
          <small :class="stat.trend >= 0 ? 'up' : 'down'">
            <i :class="stat.trend >= 0 ? 'bi bi-arrow-up-right' : 'bi bi-arrow-down-right'"></i>
            {{ Math.abs(stat.trend) }}% this week
          </small>
        </div>
      </div>
    </section>

    <section class="main-grid">
      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Sample processing</h3>
            <span class="sub">Current workload</span>
          </div>
          <button class="btn btn-ghost btn-sm">Details</button>
        </div>

        <div class="process-list">
          <div v-for="item in processing" :key="item.id" class="process-item">
            <div class="process-meta">
              <strong>{{ item.name }}</strong>
              <small>{{ item.sample }} samples</small>
            </div>
            <div class="progress-wrap">
              <div class="progress-bar" :style="{ width: item.progress + '%', background: item.color }"></div>
            </div>
            <span class="progress-value">{{ item.progress }}%</span>
          </div>
        </div>
      </div>

      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Urgent requests</h3>
            <span class="sub">Priority queue</span>
          </div>
        </div>

        <div class="alert-list">
          <div v-for="request in urgentRequests" :key="request.id" class="alert-item">
            <div class="alert-icon" :style="{ background: request.color }">
              <i :class="request.icon"></i>
            </div>
            <div>
              <strong>{{ request.patient }}</strong>
              <small>{{ request.test }} • {{ request.time }}</small>
            </div>
            <span :class="['priority-badge', request.priority]">{{ request.priority }}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="bottom-grid">
      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Turnaround time</h3>
            <span class="sub">Average by department</span>
          </div>
        </div>

        <div class="bar-chart">
          <div v-for="row in turnaround" :key="row.label" class="bar-group">
            <div class="track">
              <div class="bar" :style="{ height: row.value + '%', background: row.color }"></div>
            </div>
            <span>{{ row.label }}</span>
          </div>
        </div>
      </div>

      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Daily checklist</h3>
            <span class="sub">Lab operations</span>
          </div>
        </div>

        <ul class="task-list">
          <li v-for="task in tasks" :key="task.id" :class="task.done ? 'done' : ''">
            <input type="checkbox" :checked="task.done" readonly />
            <span>{{ task.title }}</span>
            <small>{{ task.time }}</small>
          </li>
        </ul>
      </div>
    </section>
  </div>
</template>

<script setup>
const stats = [
  { label: 'New requests', value: '148', icon: 'bi bi-file-earmark-medical', color: 'linear-gradient(135deg, #2a7de1, #5aa0f5)', trend: 12 },
  { label: 'Completed tests', value: '121', icon: 'bi bi-check2-circle', color: 'linear-gradient(135deg, #10b981, #34d399)', trend: 9 },
  { label: 'Pending review', value: '27', icon: 'bi bi-hourglass-split', color: 'linear-gradient(135deg, #f59e0b, #fbbf24)', trend: -4 },
  { label: 'Critical alerts', value: '06', icon: 'bi bi-exclamation-diamond-fill', color: 'linear-gradient(135deg, #ef4444, #fb7185)', trend: 2 },
]

const processing = [
  { id: 1, name: 'Hematology', sample: 42, progress: 78, color: '#2a7de1' },
  { id: 2, name: 'Biochemistry', sample: 31, progress: 64, color: '#10b981' },
  { id: 3, name: 'Microbiology', sample: 18, progress: 52, color: '#8b5cf6' },
  { id: 4, name: 'Immunology', sample: 12, progress: 41, color: '#f59e0b' },
]

const urgentRequests = [
  { id: 1, patient: 'Sarah James', test: 'CBC & electrolytes', time: '08:45 AM', priority: 'High', icon: 'bi bi-clipboard2-pulse', color: '#fef3c7' },
  { id: 2, patient: 'Emma Carter', test: 'Blood culture', time: '09:10 AM', priority: 'Critical', icon: 'bi bi-droplet-half', color: '#fee2e2' },
  { id: 3, patient: 'Marcus Lee', test: 'Liver function', time: '09:50 AM', priority: 'Medium', icon: 'bi bi-flask', color: '#e0f2fe' },
]

const turnaround = [
  { label: 'Mon', value: 62, color: '#2a7de1' },
  { label: 'Tue', value: 58, color: '#2dd4bf' },
  { label: 'Wed', value: 68, color: '#60a5fa' },
  { label: 'Thu', value: 75, color: '#8b5cf6' },
  { label: 'Fri', value: 55, color: '#f59e0b' },
  { label: 'Sat', value: 49, color: '#fb7185' },
  { label: 'Sun', value: 44, color: '#34d399' },
]

const tasks = [
  { id: 1, title: 'Validate urgent CBC results', time: '08:30 AM', done: true },
  { id: 2, title: 'Prepare blood culture reports', time: '09:00 AM', done: false },
  { id: 3, title: 'Check reagent inventory', time: '10:15 AM', done: false },
  { id: 4, title: 'Archive completed chemistry panels', time: '11:00 AM', done: true },
]
</script>

<style scoped>
.laboratory-dashboard {
  max-width: 1440px;
  margin: 0 auto;
}

.eyebrow {
  margin: 0 0 0.35rem;
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.09em;
  color: var(--text-muted);
  font-weight: 700;
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.page-title {
  margin: 0;
  font-size: clamp(1.7rem, 2vw, 2.2rem);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.1rem 1.15rem;
}

.stat-icon {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 1.25rem;
}

.stat-body {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.stat-body strong {
  font-size: 1.5rem;
  color: var(--text-strong);
}

.stat-body span {
  color: var(--text-muted);
  font-size: 0.78rem;
}

.stat-body small {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  font-size: 0.69rem;
  font-weight: 700;
}

.stat-body small.up {
  color: var(--success);
}

.stat-body small.down {
  color: var(--danger);
}

.main-grid,
.bottom-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1.2rem;
  margin-bottom: 1.2rem;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.2rem 0.9rem;
  border-bottom: 1px solid var(--border);
}

.card-head h3 {
  margin: 0;
  font-size: 1rem;
}

.sub {
  color: var(--text-muted);
  font-size: 0.72rem;
}

.process-list,
.alert-list,
.task-list {
  padding: 1rem 1.2rem 1.2rem;
}

.process-list {
  display: grid;
  gap: 1rem;
}

.process-item {
  display: grid;
  grid-template-columns: 1fr 1.4fr auto;
  gap: 0.8rem;
  align-items: center;
}

.process-meta {
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.process-meta strong {
  color: var(--text-strong);
}

.process-meta small {
  color: var(--text-muted);
  font-size: 0.74rem;
}

.progress-wrap {
  width: 100%;
  height: 12px;
  border-radius: 999px;
  background: rgba(148, 163, 184, 0.14);
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  border-radius: inherit;
}

.progress-value {
  font-size: 0.74rem;
  font-weight: 700;
  color: var(--text-strong);
}

.alert-list {
  display: grid;
  gap: 0.8rem;
}

.alert-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.8rem 0.9rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 14px;
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 1rem;
  color: var(--text-strong);
}

.alert-item strong {
  display: block;
  color: var(--text-strong);
}

.alert-item small {
  display: block;
  color: var(--text-muted);
  font-size: 0.74rem;
}

.priority-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.26rem 0.6rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
}

.priority-badge.High {
  background: var(--warning-soft);
  color: #b45309;
}

.priority-badge.Critical {
  background: var(--danger-soft);
  color: #b91c1c;
}

.priority-badge.Medium {
  background: var(--info-soft);
  color: #0369a1;
}

.bar-chart {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.8rem;
  align-items: end;
  min-height: 210px;
  padding: 1.2rem;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: end;
  gap: 0.5rem;
  height: 100%;
}

.track {
  width: 100%;
  height: 160px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  background: linear-gradient(180deg, rgba(42,125,225,0.04), rgba(42,125,225,0.01));
  border-radius: 12px;
  padding: 0.4rem;
}

.bar {
  width: 100%;
  min-height: 24px;
  border-radius: 10px 10px 6px 6px;
}

.bar-group span {
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 600;
}

.task-list {
  list-style: none;
  margin: 0;
  display: grid;
  gap: 0.72rem;
}

.task-list li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.8rem;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.02);
}

.task-list li.done {
  background: var(--success-soft);
  border-color: rgba(16, 185, 129, 0.18);
}

.task-list input {
  accent-color: var(--primary);
}

.task-list span {
  color: var(--text-strong);
  font-weight: 600;
}

.task-list small {
  color: var(--text-muted);
  font-size: 0.7rem;
}

@media (max-width: 900px) {
  .main-grid,
  .bottom-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .page-header {
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
  }

  .page-actions .btn {
    flex: 1;
  }

  .process-item {
    grid-template-columns: 1fr;
  }

  .alert-item {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>

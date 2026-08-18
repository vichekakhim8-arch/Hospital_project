<template>
  <div class="page nurse-dashboard">
    <header class="page-header">
      <div class="page-heading">
        <p class="eyebrow">Nurse dashboard</p>
        <h1 class="page-title">Care overview</h1>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-calendar3"></i>
          Today
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-plus-lg"></i>
          New observation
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
          <small :class="stat.trend > 0 ? 'up' : 'down'">
            <i :class="stat.trend > 0 ? 'bi bi-arrow-up-right' : 'bi bi-arrow-down-right'"></i>
            {{ Math.abs(stat.trend) }}% vs yesterday
          </small>
        </div>
      </div>
    </section>

    <section class="main-grid">
      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Patient queue</h3>
            <span class="sub">Current ward flow</span>
          </div>
          <button class="btn btn-ghost btn-sm">View all</button>
        </div>

        <div class="queue-list">
          <div v-for="patient in queue" :key="patient.id" class="queue-item">
            <div class="patient-mini">
              <div class="avatar">{{ initials(patient.name) }}</div>
              <div>
                <strong>{{ patient.name }}</strong>
                <small>{{ patient.room }} • {{ patient.reason }}</small>
              </div>
            </div>
            <span :class="['status-pill', patient.statusClass]">{{ patient.status }}</span>
          </div>
        </div>
      </div>

      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Today's alerts</h3>
            <span class="sub">Care priorities</span>
          </div>
        </div>

        <div class="alert-list">
          <div v-for="alert in alerts" :key="alert.id" class="alert-item">
            <div class="alert-icon" :style="{ background: alert.color }">
              <i :class="alert.icon"></i>
            </div>
            <div>
              <strong>{{ alert.title }}</strong>
              <small>{{ alert.detail }}</small>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="bottom-grid">
      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Vitals trend</h3>
            <span class="sub">Last 7 days</span>
          </div>
        </div>

        <div class="bars-chart">
          <div v-for="day in vitalsTrend" :key="day.label" class="bar-group">
            <div class="bar-track">
              <div class="bar" :style="{ height: day.value + '%', background: day.color }"></div>
            </div>
            <span>{{ day.label }}</span>
          </div>
        </div>
      </div>

      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Care tasks</h3>
            <span class="sub">Nursing checklist</span>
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
  { label: 'Patients in care', value: '184', icon: 'bi bi-people-fill', color: 'linear-gradient(135deg, #2a7de1, #5aa0f5)', trend: 8 },
  { label: 'Vital signs checked', value: '96%', icon: 'bi bi-heart-pulse-fill', color: 'linear-gradient(135deg, #14b8a6, #22c55e)', trend: 12 },
  { label: 'Medication rounds', value: '21', icon: 'bi bi-capsule-pill', color: 'linear-gradient(135deg, #8b5cf6, #c084fc)', trend: 6 },
  { label: 'Pending reviews', value: '07', icon: 'bi bi-exclamation-triangle-fill', color: 'linear-gradient(135deg, #f59e0b, #fb7185)', trend: -4 },
]

const queue = [
  { id: 1, name: 'Sarah James', room: 'Ward A-12', reason: 'Post-op check', status: 'In review', statusClass: 'warning' },
  { id: 2, name: 'Daniel Brooks', room: 'Ward B-03', reason: 'Medication', status: 'Ready', statusClass: 'success' },
  { id: 3, name: 'Emma Carter', room: 'ER-05', reason: 'Vitals follow-up', status: 'Waiting', statusClass: 'info' },
  { id: 4, name: 'Noah Patel', room: 'Ward C-10', reason: 'Observation', status: 'Escalated', statusClass: 'danger' },
]

const alerts = [
  { id: 1, title: 'Blood pressure alert', detail: 'Patient in Ward B-03 needs review', icon: 'bi bi-heart-pulse-fill', color: '#ecfeff' },
  { id: 2, title: 'Medication due', detail: '3 medication rounds due within 30 minutes', icon: 'bi bi-clock-history', color: '#fef3c7' },
  { id: 3, title: 'Lab follow-up', detail: '2 results pending physician sign-off', icon: 'bi bi-flask', color: '#ede9fe' },
]

const vitalsTrend = [
  { label: 'M', value: 64, color: '#2a7de1' },
  { label: 'T', value: 72, color: '#34d399' },
  { label: 'W', value: 58, color: '#f59e0b' },
  { label: 'T', value: 80, color: '#3b82f6' },
  { label: 'F', value: 69, color: '#a78bfa' },
  { label: 'S', value: 76, color: '#14b8a6' },
  { label: 'S', value: 66, color: '#fb7185' },
]

const tasks = [
  { id: 1, title: 'Check wound dressings', time: '08:30 AM', done: true },
  { id: 2, title: 'Update patient charts', time: '09:00 AM', done: false },
  { id: 3, title: 'Administer evening medication', time: '09:45 AM', done: false },
  { id: 4, title: 'Monitor IV fluids', time: '10:15 AM', done: true },
]

const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
</script>

<style scoped>
.nurse-dashboard {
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
  font-size: clamp(1.7rem, 2vw, 2.2rem);
  margin: 0;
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
  font-size: 1.3rem;
  box-shadow: 0 12px 26px rgba(42, 125, 225, 0.18);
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
  grid-template-columns: 1.3fr 0.9fr;
  gap: 1.2rem;
  margin-bottom: 1.2rem;
}

.panel {
  min-height: 250px;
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
  font-size: 1.02rem;
}

.sub {
  color: var(--text-muted);
  font-size: 0.72rem;
}

.queue-list,
.alert-list {
  padding: 1rem 1.2rem 1.2rem;
  display: grid;
  gap: 0.75rem;
}

.queue-item,
.alert-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.8rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 14px;
  background: var(--surface-2);
}

.patient-mini {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--primary-light), var(--primary));
  color: #fff;
  display: grid;
  place-items: center;
  font-size: 0.76rem;
  font-weight: 800;
}

.patient-mini strong,
.alert-item strong {
  display: block;
  color: var(--text-strong);
}

.patient-mini small,
.alert-item small {
  color: var(--text-muted);
  font-size: 0.77rem;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  padding: 0.3rem 0.6rem;
  font-size: 0.68rem;
  font-weight: 700;
}

.status-pill.warning {
  background: var(--warning-soft);
  color: #b45309;
}

.status-pill.success {
  background: var(--success-soft);
  color: #047857;
}

.status-pill.info {
  background: var(--info-soft);
  color: #0369a1;
}

.status-pill.danger {
  background: var(--danger-soft);
  color: #b91c1c;
}

.alert-item {
  justify-content: flex-start;
}

.alert-icon {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: var(--text-strong);
}

.bars-chart {
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  gap: 0.85rem;
  align-items: end;
  min-height: 200px;
  padding: 1.2rem;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  height: 100%;
}

.bar-track {
  width: 100%;
  height: 150px;
  display: flex;
  align-items: flex-end;
  justify-content: center;
  border-radius: 12px;
  background: linear-gradient(180deg, rgba(42, 125, 225, 0.04), rgba(42, 125, 225, 0.01));
  padding: 0.4rem;
}

.bar {
  width: 100%;
  border-radius: 10px 10px 6px 6px;
  min-height: 24px;
}

.bar-group span {
  font-size: 0.72rem;
  color: var(--text-muted);
  font-weight: 600;
}

.task-list {
  list-style: none;
  margin: 0;
  padding: 1rem 1.2rem 1.2rem;
  display: grid;
  gap: 0.7rem;
}

.task-list li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 0.75rem;
  padding: 0.7rem 0.8rem;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: rgba(148,163,184,0.02);
}

.task-list li.done {
  background: var(--success-soft);
  border-color: rgba(16,185,129,0.18);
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

@media (max-width: 600px) {
  .page-header {
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
  }

  .page-actions .btn {
    flex: 1;
  }

  .queue-item {
    align-items: flex-start;
    flex-direction: column;
  }

  .bars-chart {
    gap: 0.5rem;
  }
}
</style>

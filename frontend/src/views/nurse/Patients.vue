<template>
  <div class="page nurse-patients">
    <header class="page-header">
      <div class="page-heading">
        <p class="eyebrow">Nursing ward</p>
        <h1 class="page-title">Patient records</h1>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-download"></i>
          Export
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-person-plus"></i>
          New patient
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
        </div>
      </div>
    </section>

    <section class="toolbar card">
      <div class="search-box">
        <i class="bi bi-search"></i>
        <input v-model="search" type="search" placeholder="Search patient by name or ID" />
      </div>

      <select v-model="filterStatus">
        <option value="">All status</option>
        <option value="Stable">Stable</option>
        <option value="Monitoring">Monitoring</option>
        <option value="Critical">Critical</option>
        <option value="Recovered">Recovered</option>
      </select>

      <select v-model="filterWard">
        <option value="">All wards</option>
        <option value="Ward A">Ward A</option>
        <option value="Ward B">Ward B</option>
        <option value="Ward C">Ward C</option>
        <option value="ICU">ICU</option>
      </select>
    </section>

    <section class="table-card card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Patient</th>
              <th>ID</th>
              <th>Ward</th>
              <th>Condition</th>
              <th>Last vitals</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="patient in filteredPatients" :key="patient.id">
              <td data-label="Patient">
                <div class="patient-cell">
                  <div class="avatar">{{ initials(patient.name) }}</div>
                  <div>
                    <strong>{{ patient.name }}</strong>
                    <small>{{ patient.age }} yrs • {{ patient.gender }}</small>
                  </div>
                </div>
              </td>
              <td data-label="ID">#{{ patient.id }}</td>
              <td data-label="Ward">{{ patient.ward }}</td>
              <td data-label="Condition">{{ patient.condition }}</td>
              <td data-label="Last vitals">{{ patient.vitals }}</td>
              <td data-label="Status">
                <span :class="['status-badge', patient.statusClass]">{{ patient.status }}</span>
              </td>
              <td data-label="Actions">
                <div class="action-group">
                  <button class="icon-action" title="View record">
                    <i class="bi bi-eye"></i>
                  </button>
                  <button class="icon-action" title="Edit patient">
                    <i class="bi bi-pencil-square"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredPatients.length === 0">
              <td colspan="7">
                <div class="empty-state">
                  <i class="bi bi-people"></i>
                  <p>No patients match your filters.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const search = ref('')
const filterStatus = ref('')
const filterWard = ref('')

const stats = [
  { label: 'Inpatients', value: '126', icon: 'bi bi-bed', color: 'linear-gradient(135deg, #2a7de1, #60a5fa)' },
  { label: 'Discharged', value: '32', icon: 'bi bi-check-circle-fill', color: 'linear-gradient(135deg, #10b981, #34d399)' },
  { label: 'Critical care', value: '08', icon: 'bi bi-heart-pulse-fill', color: 'linear-gradient(135deg, #ef4444, #fb7185)' },
  { label: 'This week', value: '74', icon: 'bi bi-calendar2-week-fill', color: 'linear-gradient(135deg, #8b5cf6, #c084fc)' },
]

const patients = [
  { id: 1042, name: 'Sarah James', age: 42, gender: 'Female', ward: 'Ward A', condition: 'Post-op recovery', vitals: 'BP 118/76 • HR 72', status: 'Stable', statusClass: 'success' },
  { id: 1045, name: 'Daniel Brooks', age: 63, gender: 'Male', ward: 'Ward B', condition: 'Cardiac monitoring', vitals: 'BP 132/88 • HR 84', status: 'Monitoring', statusClass: 'warning' },
  { id: 1051, name: 'Emma Carter', age: 29, gender: 'Female', ward: 'ICU', condition: 'Respiratory care', vitals: 'BP 96/58 • HR 110', status: 'Critical', statusClass: 'danger' },
  { id: 1088, name: 'Marcus Lee', age: 51, gender: 'Male', ward: 'Ward C', condition: 'Mobility rehab', vitals: 'BP 120/80 • HR 70', status: 'Recovered', statusClass: 'info' },
  { id: 1094, name: 'Alicia Moore', age: 36, gender: 'Female', ward: 'Ward A', condition: 'Observation', vitals: 'BP 124/82 • HR 75', status: 'Stable', statusClass: 'success' },
  { id: 1100, name: 'Daniel Kim', age: 58, gender: 'Male', ward: 'Ward B', condition: 'Diabetes follow-up', vitals: 'BP 128/84 • HR 76', status: 'Monitoring', statusClass: 'warning' },
]

const filteredPatients = computed(() => {
  return patients.filter((patient) => {
    const query = search.value.trim().toLowerCase()
    const matchesSearch = !query || patient.name.toLowerCase().includes(query) || String(patient.id).includes(query)
    const matchesStatus = !filterStatus.value || patient.status === filterStatus.value
    const matchesWard = !filterWard.value || patient.ward === filterWard.value
    return matchesSearch && matchesStatus && matchesWard
  })
})

const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
</script>

<style scoped>
.nurse-patients {
  max-width: 1420px;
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
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}

.page-title {
  margin: 0;
  font-size: clamp(1.75rem, 2vw, 2.3rem);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 1rem;
  margin-bottom: 1.2rem;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 1rem 1.1rem;
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 14px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 1.2rem;
}

.stat-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.stat-body strong {
  font-size: 1.4rem;
  color: var(--text-strong);
}

.stat-body span {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.toolbar {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(140px, 1fr) minmax(140px, 1fr);
  gap: 0.9rem;
  padding: 1rem;
  margin-bottom: 1.2rem;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 0.8rem 0.9rem;
}

.search-box i {
  color: var(--text-muted);
}

.search-box input,
.toolbar select {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: var(--text-strong);
  font: inherit;
}

.toolbar select {
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
  padding: 0.8rem 0.9rem;
}

.table-card {
  overflow: hidden;
}

.table-wrap {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 740px;
}

.data-table th {
  text-align: left;
  padding: 0.9rem 1rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  background: rgba(15,23,42,0.02);
  border-bottom: 1px solid var(--border);
}

.data-table td {
  padding: 0.95rem 1rem;
  border-bottom: 1px solid var(--border);
  color: var(--text);
  vertical-align: middle;
}

.data-table tbody tr:hover {
  background: rgba(42,125,225,0.025);
}

.patient-cell {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.avatar {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #2a7de1, #60a5fa);
  color: #fff;
  font-weight: 800;
}

.patient-cell strong {
  display: block;
  color: var(--text-strong);
}

.patient-cell small {
  color: var(--text-muted);
  font-size: 0.74rem;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.28rem 0.6rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
}

.success {
  background: var(--success-soft);
  color: #047857;
}

.warning {
  background: var(--warning-soft);
  color: #b45309;
}

.danger {
  background: var(--danger-soft);
  color: #b91c1c;
}

.info {
  background: var(--info-soft);
  color: #0369a1;
}

.action-group {
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.icon-action {
  width: 34px;
  height: 34px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  transition: all 0.2s ease;
}

.icon-action:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-soft);
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 0.5rem;
  padding: 2rem 1rem;
  color: var(--text-muted);
}

.empty-state i {
  font-size: 1.7rem;
}

@media (max-width: 760px) {
  .toolbar {
    grid-template-columns: 1fr;
  }

  .page-header {
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
  }

  .page-actions .btn {
    flex: 1;
  }
}
</style>

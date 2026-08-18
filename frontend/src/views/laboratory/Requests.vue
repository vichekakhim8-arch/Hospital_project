<template>
  <div class="page laboratory-requests">
    <header class="page-header">
      <div class="page-heading">
        <p class="eyebrow">Lab requests</p>
        <h1 class="page-title">Sample requests</h1>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-funnel"></i>
          Filter
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-plus-lg"></i>
          New request
        </button>
      </div>
    </header>

    <section class="toolbar card">
      <div class="search-box">
        <i class="bi bi-search"></i>
        <input v-model="search" type="search" placeholder="Search patient or test" />
      </div>

      <select v-model="filterStatus">
        <option value="">All status</option>
        <option value="Pending">Pending</option>
        <option value="In progress">In progress</option>
        <option value="Completed">Completed</option>
      </select>

      <select v-model="filterDepartment">
        <option value="">All departments</option>
        <option value="Cardiology">Cardiology</option>
        <option value="Neurology">Neurology</option>
        <option value="General">General</option>
      </select>
    </section>

    <section class="table-card card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Test</th>
              <th>Department</th>
              <th>Requested</th>
              <th>Status</th>
              <th>Priority</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="request in filteredRequests" :key="request.id">
              <td data-label="Patient">
                <div class="patient-cell">
                  <div class="avatar">{{ initials(request.patient) }}</div>
                  <div>
                    <strong>{{ request.patient }}</strong>
                    <small>#{{ request.id }}</small>
                  </div>
                </div>
              </td>
              <td data-label="Test">{{ request.test }}</td>
              <td data-label="Department">{{ request.department }}</td>
              <td data-label="Requested">{{ request.requested }}</td>
              <td data-label="Status">
                <span :class="['status-badge', request.statusClass]">{{ request.status }}</span>
              </td>
              <td data-label="Priority">
                <span :class="['priority-badge', request.priority]">{{ request.priority }}</span>
              </td>
              <td data-label="Actions">
                <div class="action-group">
                  <button class="icon-action" title="View request">
                    <i class="bi bi-eye"></i>
                  </button>
                  <button class="icon-action" title="Process request">
                    <i class="bi bi-arrow-right-circle"></i>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="filteredRequests.length === 0">
              <td colspan="7">
                <div class="empty-state">
                  <i class="bi bi-file-earmark-medical"></i>
                  <p>No requests found.</p>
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
const filterDepartment = ref('')

const requests = [
  { id: 8102, patient: 'Sarah James', test: 'Complete blood count', department: 'Cardiology', requested: '08:35 AM', status: 'Pending', statusClass: 'pending', priority: 'High' },
  { id: 8106, patient: 'Emma Carter', test: 'Blood culture', department: 'General', requested: '09:10 AM', status: 'In progress', statusClass: 'progress', priority: 'Critical' },
  { id: 8108, patient: 'Marcus Lee', test: 'Liver function test', department: 'Neurology', requested: '09:50 AM', status: 'Completed', statusClass: 'success', priority: 'Medium' },
  { id: 8114, patient: 'Daniel Brooks', test: 'Electrolyte panel', department: 'Cardiology', requested: '10:20 AM', status: 'In progress', statusClass: 'progress', priority: 'High' },
  { id: 8117, patient: 'Alicia Moore', test: 'Urinalysis', department: 'General', requested: '10:45 AM', status: 'Pending', statusClass: 'pending', priority: 'Low' },
]

const filteredRequests = computed(() => {
  return requests.filter((item) => {
    const query = search.value.trim().toLowerCase()
    const matchesQuery = !query || item.patient.toLowerCase().includes(query) || item.test.toLowerCase().includes(query)
    const matchesStatus = !filterStatus.value || item.status === filterStatus.value
    const matchesDepartment = !filterDepartment.value || item.department === filterDepartment.value
    return matchesQuery && matchesStatus && matchesDepartment
  })
})

const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
</script>

<style scoped>
.laboratory-requests {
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
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.page-title {
  margin: 0;
  font-size: clamp(1.75rem, 2vw, 2.3rem);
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
  gap: 0.7rem;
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
  outline: none;
  border: none;
  background: transparent;
  color: var(--text-strong);
  font: inherit;
}

.toolbar select {
  border: 1px solid var(--border);
  background: var(--surface-2);
  border-radius: 12px;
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
  min-width: 780px;
}

.data-table th {
  text-align: left;
  padding: 0.9rem 1rem;
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  background: rgba(15, 23, 42, 0.02);
  border-bottom: 1px solid var(--border);
}

.data-table td {
  padding: 0.95rem 1rem;
  border-bottom: 1px solid var(--border);
  color: var(--text);
  vertical-align: middle;
}

.data-table tbody tr:hover {
  background: rgba(42, 125, 225, 0.025);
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
  color: #fff;
  font-weight: 800;
  background: linear-gradient(135deg, #2a7de1, #60a5fa);
}

.patient-cell strong {
  display: block;
  color: var(--text-strong);
}

.patient-cell small {
  color: var(--text-muted);
  font-size: 0.74rem;
}

.status-badge,
.priority-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.28rem 0.6rem;
  border-radius: 999px;
  font-size: 0.7rem;
  font-weight: 700;
}

.status-badge.pending {
  background: var(--warning-soft);
  color: #b45309;
}

.status-badge.progress {
  background: var(--info-soft);
  color: #0369a1;
}

.status-badge.success {
  background: var(--success-soft);
  color: #047857;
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

.priority-badge.Low {
  background: var(--success-soft);
  color: #047857;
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

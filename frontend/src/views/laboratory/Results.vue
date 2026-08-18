<template>
  <div class="page laboratory-results">
    <header class="page-header">
      <div class="page-heading">
        <p class="eyebrow">Lab results</p>
        <h1 class="page-title">Result review</h1>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-file-earmark-arrow-down"></i>
          Export
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-plus-lg"></i>
          Add result
        </button>
      </div>
    </header>

    <section class="result-grid">
      <div v-for="result in results" :key="result.id" class="result-card card card-hover">
        <div class="result-top">
          <div>
            <p class="small-label">Patient</p>
            <h3>{{ result.patient }}</h3>
          </div>
          <span :class="['status-pill', result.statusClass]">{{ result.status }}</span>
        </div>

        <div class="detail-list">
          <div><span>Test</span><strong>{{ result.test }}</strong></div>
          <div><span>Doctor</span><strong>{{ result.doctor }}</strong></div>
          <div><span>Result</span><strong>{{ result.result }}</strong></div>
          <div><span>Updated</span><strong>{{ result.updated }}</strong></div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const results = [
  { id: 1, patient: 'Sarah James', test: 'CBC', doctor: 'Dr. Parker', result: 'Normal profile', updated: '08:40 AM', status: 'Reviewed', statusClass: 'success' },
  { id: 2, patient: 'Emma Carter', test: 'Blood culture', doctor: 'Dr. S. Lee', result: 'Pending culture growth', updated: '09:15 AM', status: 'Pending', statusClass: 'warning' },
  { id: 3, patient: 'Marcus Lee', test: 'Liver function', doctor: 'Dr. Ahmed', result: 'Mild elevation', updated: '09:55 AM', status: 'Attention', statusClass: 'danger' },
  { id: 4, patient: 'Daniel Brooks', test: 'Electrolytes', doctor: 'Dr. Bennett', result: 'Stable', updated: '10:30 AM', status: 'Reviewed', statusClass: 'success' },
]
</script>

<style scoped>
.laboratory-results {
  max-width: 1420px;
  margin: 0 auto;
}

.eyebrow {
  margin: 0 0 0.35rem;
  font-size: 0.7rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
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

.result-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
}

.result-card {
  padding: 1rem 1.1rem;
}

.result-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.small-label {
  margin: 0 0 0.2rem;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.result-top h3 {
  margin: 0;
  font-size: 1.08rem;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 700;
}

.status-pill.success {
  background: var(--success-soft);
  color: #047857;
}

.status-pill.warning {
  background: var(--warning-soft);
  color: #b45309;
}

.status-pill.danger {
  background: var(--danger-soft);
  color: #b91c1c;
}

.detail-list {
  display: grid;
  gap: 0.7rem;
}

.detail-list div {
  display: grid;
  grid-template-columns: 90px 1fr;
  gap: 0.75rem;
  align-items: center;
}

.detail-list span {
  color: var(--text-muted);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.detail-list strong {
  color: var(--text-strong);
}

@media (max-width: 560px) {
  .detail-list div {
    grid-template-columns: 1fr;
    gap: 0.2rem;
  }
}
</style>

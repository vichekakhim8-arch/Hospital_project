<script setup>
defineProps({
  patients: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <div class="queue-card card card-pad">
    <div class="queue-head">
      <h3>Queue overview</h3>
      <span class="badge badge-primary">Live</span>
    </div>

    <div v-if="patients.length" class="queue-list">
      <div v-for="(patient, index) in patients" :key="patient.id || index" class="queue-item">
        <div class="rank">#{{ index + 1 }}</div>
        <div class="name-block">
          <strong>{{ patient.name || 'Patient' }}</strong>
          <small>{{ patient.case || 'Consultation' }}</small>
        </div>
        <span class="queue-status">{{ patient.status || 'Waiting' }}</span>
      </div>
    </div>

    <div v-else class="empty-state">
      <i class="bi bi-clipboard2-pulse"></i>
      <p>No queue entries yet.</p>
    </div>
  </div>
</template>

<style scoped>
.queue-card {
  width: 100%;
}

.queue-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  margin-bottom: 1rem;
}

.queue-head h3 {
  margin: 0;
}

.queue-list {
  display: grid;
  gap: 0.75rem;
}

.queue-item {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 0.75rem 0.8rem;
  border-radius: 12px;
  background: var(--surface-2);
}

.rank {
  width: 42px;
  height: 42px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  background: var(--primary-soft);
  color: var(--primary);
  font-weight: 800;
}

.name-block {
  flex: 1;
  min-width: 0;
}

.name-block strong,
.name-block small {
  display: block;
}

.name-block small {
  color: var(--text-muted);
}

.queue-status {
  padding: 0.28rem 0.6rem;
  border-radius: 999px;
  background: var(--warning-soft);
  color: #b45309;
  font-size: 0.72rem;
  font-weight: 700;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 0.5rem;
  padding: 1.4rem 1rem;
  color: var(--text-muted);
  border: 1px dashed var(--border);
  border-radius: 12px;
}
</style>

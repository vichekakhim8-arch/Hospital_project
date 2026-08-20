<script setup>
defineProps({
  patient: {
    type: Object,
    default: () => ({})
  }
})
</script>

<template>
  <article class="patient-card card card-hover">
    <div class="avatar-wrap">
      <div class="patient-avatar">{{ (patient.name || 'PT').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() }}</div>
    </div>

    <div class="patient-body">
      <div class="top-row">
        <h3>{{ patient.name || 'John Carter' }}</h3>
        <span class="badge badge-success">{{ patient.status || 'Stable' }}</span>
      </div>

      <p class="meta"><i class="bi bi-person-vcard"></i> ID: {{ patient.id || 'PAT-1048' }}</p>
      <p class="meta"><i class="bi bi-calendar2-week"></i> {{ patient.lastVisit || 'Last visit: 2026-08-12' }}</p>
    </div>
  </article>
</template>

<style scoped>
.patient-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1rem;
}

.patient-avatar {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, #0d9488, #0f766e);
  color: #fff;
  font-weight: 800;
}

.patient-body {
  flex: 1;
}

.top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  margin-bottom: 0.4rem;
}

h3 {
  font-size: 1rem;
}

.meta {
  margin: 0.28rem 0;
  color: var(--text-muted);
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.meta i {
  color: var(--success);
}
</style>

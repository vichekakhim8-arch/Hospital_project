<script setup>
defineProps({
  ticket: {
    type: Object,
    default: () => ({})
  }
})
</script>

<template>
  <div class="ticket-card card">
    <div class="ticket-top">
      <span class="ticket-label">Current ticket</span>
      <span class="badge badge-primary">{{ ticket.code || 'A-204' }}</span>
    </div>

    <h3>{{ ticket.patient || 'Maya Thompson' }}</h3>
    <p>{{ ticket.department || 'General Consultation' }}</p>
  </div>
</template>

<style scoped>
.ticket-card {
  padding: 1rem 1.1rem;
  background: linear-gradient(135deg, rgba(42, 125, 225, 0.08), rgba(90, 155, 232, 0.02));
}

.ticket-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.8rem;
}

.ticket-label {
  font-size: 0.72rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

h3 {
  margin: 0 0 0.35rem;
  font-size: 1.1rem;
}

p {
  margin: 0;
  color: var(--text-muted);
}
</style>

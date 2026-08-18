<script setup>
defineProps({
  appointment: {
    type: Object,
    default: () => ({})
  }
})
</script>

<template>
  <article class="appointment-card card card-hover">
    <div class="card-header">
      <div>
        <p class="eyebrow">Appointment</p>
        <h3>{{ appointment.patientName || 'Patient Name' }}</h3>
      </div>
      <span class="status-badge success">{{ appointment.status || 'Confirmed' }}</span>
    </div>

    <div class="meta-grid">
      <div>
        <span class="label">Doctor</span>
        <strong>{{ appointment.doctorName || 'Dr. Smith' }}</strong>
      </div>
      <div>
        <span class="label">Date</span>
        <strong>{{ appointment.date || '2026-08-20' }}</strong>
      </div>
      <div>
        <span class="label">Time</span>
        <strong>{{ appointment.time || '09:30 AM' }}</strong>
      </div>
      <div>
        <span class="label">Type</span>
        <strong>{{ appointment.type || 'Consultation' }}</strong>
      </div>
    </div>
  </article>
</template>

<style scoped>
.appointment-card {
  padding: 1.1rem 1.2rem;
}

.card-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.eyebrow {
  margin: 0 0 0.2rem;
  color: var(--text-muted);
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

h3 {
  font-size: 1.08rem;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.7rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
}

.status-badge.success {
  background: var(--success-soft);
  color: #047857;
}

.meta-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.9rem;
}

.label {
  display: block;
  color: var(--text-muted);
  font-size: 0.7rem;
  margin-bottom: 0.18rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

strong {
  color: var(--text-strong);
}
</style>

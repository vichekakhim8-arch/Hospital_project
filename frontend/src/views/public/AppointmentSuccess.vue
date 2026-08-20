<template>
  <div class="AppointmentSuccess page-container">
    <div class="card success-card">
      <div class="success-icon"><i class="bi bi-check-circle-fill" aria-hidden="true"></i></div>
      <h1 class="success-title">Appointment Booked!</h1>
      <p class="success-sub">Your appointment has been successfully scheduled.</p>

      <div class="ref-box" v-if="appointmentId">
        <span>Appointment ID</span>
        <strong>#{{ appointmentId }}</strong>
      </div>

      <div class="success-actions">
        <RouterLink to="/book-appointment" class="btn btn-primary">
          <i class="bi bi-calendar-plus" aria-hidden="true"></i> Book Another
        </RouterLink>
        <RouterLink to="/home" class="btn btn-outline">
          <i class="bi bi-house" aria-hidden="true"></i> Back Home
        </RouterLink>
      </div>

      <p class="success-note">
        <i class="bi bi-envelope-check" aria-hidden="true"></i>
        A confirmation has been sent to your registered contact details.
      </p>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

const appointmentId = computed(() => route.query.id || '')
</script>

<style scoped>
.page-container {
  max-width: 640px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.success-card {
  padding: 3rem 2.5rem;
  text-align: center;
}

.success-icon {
  width: 84px;
  height: 84px;
  margin: 0 auto 1.25rem;
  border-radius: 50%;
  background: var(--success-soft);
  color: var(--success);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 3rem;
}

.success-title {
  font-size: 1.8rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.success-sub {
  color: var(--text-secondary);
  margin: 0 0 1.5rem;
}

.ref-box {
  display: inline-flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 0.9rem 1.75rem;
  background: var(--gray-50);
  border: 1px dashed var(--border);
  border-radius: var(--radius);
  margin-bottom: 1.75rem;
}

.ref-box span {
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
}

.ref-box strong {
  font-size: 1.4rem;
  color: var(--primary);
}

.success-actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.success-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.45rem;
  font-size: 0.82rem;
  color: var(--text-muted);
  margin: 1.75rem 0 0;
}

.success-note i {
  color: var(--success-dark);
}
</style>
<template>
  <div class="page">
    <PageHeader title="Patient Registration" subtitle="Create a patient account to access the patient portal." />

    <div class="register-wrap">
      <div class="card card-pad register-card">
        <div class="register-icon" aria-hidden="true"><i class="bi bi-person-plus"></i></div>
        <h3>New to the hospital?</h3>
        <p>
          Register a new patient account to book appointments, view your medical history, prescriptions,
          lab results and bills — all from one place.
        </p>
        <ul class="register-list">
          <li><i class="bi bi-calendar-check" aria-hidden="true"></i> Book and manage appointments online</li>
          <li><i class="bi bi-file-medical" aria-hidden="true"></i> Access your medical records</li>
          <li><i class="bi bi-prescription2" aria-hidden="true"></i> View active and past prescriptions</li>
          <li><i class="bi bi-receipt" aria-hidden="true"></i> Track your bills and payments</li>
        </ul>
        <div class="register-actions">
          <RouterLink to="/register" class="btn btn-primary">
            <i class="bi bi-person-plus" aria-hidden="true"></i>
            Create Account
          </RouterLink>
        </div>
        <p class="register-note">
          Already have an account? <RouterLink to="/login">Sign in here</RouterLink>.
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import PageHeader from '../../components/common/PageHeader.vue'
</script>

<style scoped>
.register-wrap {
  display: flex;
  justify-content: center;
}

.register-card {
  max-width: 520px;
  width: 100%;
  padding: 2rem 2.25rem;
  text-align: center;
}

.register-icon {
  width: 64px;
  height: 64px;
  margin: 0 auto 1rem;
  border-radius: 18px;
  background: var(--primary-soft);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.6rem;
}

.register-card h3 {
  font-size: 19px;
  margin-bottom: 0.5rem;
}

.register-card p {
  color: var(--text-secondary);
  line-height: 1.6;
  margin: 0 0 1.25rem;
}

.register-list {
  list-style: none;
  margin: 0 0 1.5rem;
  padding: 0;
  text-align: left;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.register-list li {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 13.5px;
  color: var(--text);
}

.register-list i {
  width: 22px;
  height: 22px;
  min-width: 22px;
  border-radius: 6px;
  background: var(--success-soft);
  color: var(--success-dark);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
}

.register-actions {
  display: flex;
  justify-content: center;
}

.register-note {
  font-size: 13px;
  color: var(--text-muted);
  margin: 1rem 0 0;
}
</style>
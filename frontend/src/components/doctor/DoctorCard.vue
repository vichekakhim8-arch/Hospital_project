<script setup>
defineProps({
  doctor: {
    type: Object,
    default: () => ({})
  }
})
</script>

<template>
  <article class="doctor-card card card-hover">
    <div class="avatar-wrap">
      <div class="doctor-avatar">{{ (doctor.name || 'DR').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() }}</div>
    </div>

    <div class="doctor-body">
      <div class="top-row">
        <h3>{{ doctor.name || 'Dr. Amelia Hart' }}</h3>
        <span class="badge badge-primary">{{ doctor.specialty || 'Cardiology' }}</span>
      </div>

      <p class="meta"><i class="bi bi-hospital"></i> {{ doctor.department || 'Emergency Care' }}</p>
      <p class="meta"><i class="bi bi-clock-history"></i> {{ doctor.shift || 'Mon - Fri • 08:00 - 16:00' }}</p>
    </div>
  </article>
</template>

<style scoped>
.doctor-card {
  padding: 1rem;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.avatar-wrap {
  flex-shrink: 0;
}

.doctor-avatar {
  width: 56px;
  height: 56px;
  border-radius: 18px;
  display: grid;
  place-items: center;
  font-weight: 800;
  color: #fff;
  background: linear-gradient(135deg, var(--primary-light), var(--primary-dark));
  box-shadow: 0 12px 24px rgba(42, 125, 225, 0.22);
}

.doctor-body {
  flex: 1;
  min-width: 0;
}

.top-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.6rem;
  margin-bottom: 0.5rem;
}

h3 {
  font-size: 1rem;
}

.meta {
  margin: 0.25rem 0;
  color: var(--text-muted);
  font-size: 0.8rem;
  display: flex;
  align-items: center;
  gap: 0.45rem;
}

.meta i {
  color: var(--primary);
}
</style>

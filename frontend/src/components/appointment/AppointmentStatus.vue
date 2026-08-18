<script setup>
defineProps({
  status: {
    type: String,
    default: 'Confirmed'
  },
  muted: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <span :class="['status-pill', status.toLowerCase(), { muted }]">
    <i class="bi bi-circle-fill"></i>
    {{ status }}
  </span>
</template>

<style scoped>
.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.35rem 0.7rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
  border: 1px solid transparent;
}

.status-pill i {
  font-size: 0.6rem;
}

.confirmed {
  background: var(--success-soft);
  color: #047857;
  border-color: rgba(16, 185, 129, 0.2);
}

.pending {
  background: var(--warning-soft);
  color: #b45309;
  border-color: rgba(245, 158, 11, 0.25);
}

.cancelled {
  background: var(--danger-soft);
  color: #b91c1c;
  border-color: rgba(239, 68, 68, 0.2);
}

.completed {
  background: var(--info-soft);
  color: #0369a1;
  border-color: rgba(14, 165, 233, 0.2);
}

.muted {
  opacity: 0.7;
}
</style>

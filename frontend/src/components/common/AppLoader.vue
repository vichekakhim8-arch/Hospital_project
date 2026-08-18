<script setup>
defineProps({
  text: {
    type: String,
    default: 'Loading...'
  },
  size: {
    type: String,
    default: 'md'
  }
})
</script>

<template>
  <div class="loader-shell" role="status" aria-live="polite">
    <div :class="['spinner', `spinner-${size}`]" aria-hidden="true"></div>
    <p>{{ text }}</p>
  </div>
</template>

<style scoped>
.loader-shell {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.85rem;
  padding: 1.25rem;
  color: var(--text-muted);
}

.spinner {
  width: 42px;
  height: 42px;
  border: 3px solid rgba(42, 125, 225, 0.12);
  border-top-color: var(--primary);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

.spinner-sm {
  width: 24px;
  height: 24px;
  border-width: 2px;
}

.spinner-lg {
  width: 56px;
  height: 56px;
}

.loader-shell p {
  margin: 0;
  font-size: 0.83rem;
  font-weight: 600;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

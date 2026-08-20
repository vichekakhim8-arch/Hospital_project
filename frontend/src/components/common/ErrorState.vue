<script setup>
defineProps({
  title: { type: String, default: 'Unable to load data' },
  message: { type: String, default: '' },
  icon: { type: String, default: 'bi bi-cloud-slash' },
  showRetry: { type: Boolean, default: true },
  retryText: { type: String, default: 'Try again' },
})
defineEmits(['retry'])
</script>

<template>
  <div class="error-state" role="alert">
    <div class="error-icon" aria-hidden="true">
      <i :class="icon"></i>
    </div>
    <h4>{{ title }}</h4>
    <p v-if="message">{{ message }}</p>
    <button v-if="showRetry" type="button" class="btn btn-outline btn-sm" @click="$emit('retry')">
      <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
      {{ retryText }}
    </button>
  </div>
</template>

<style scoped>
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  text-align: center;
  padding: 2.5rem 1.5rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}
.error-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--danger-soft);
  color: var(--danger);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  margin-bottom: 0.25rem;
}
.error-state h4 {
  font-size: 15px;
  color: var(--text-strong);
}
.error-state p {
  margin: 0;
  max-width: 480px;
  font-size: 13px;
  color: var(--text-muted);
  line-height: 1.55;
}
.error-state .btn {
  margin-top: 0.5rem;
}
</style>
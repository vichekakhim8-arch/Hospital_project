<script setup>
defineProps({
  icon: { type: String, default: 'bi bi-inboxes' },
  title: { type: String, default: 'Nothing here yet' },
  message: { type: String, default: 'No records found.' },
})
</script>

<template>
  <div class="empty-state">
    <i :class="icon" aria-hidden="true"></i>
    <h4>{{ title }}</h4>
    <p>{{ message }}</p>
    <div v-if="$slots.default" class="empty-state-actions">
      <slot />
    </div>
  </div>
</template>

<style scoped>
.empty-state-actions {
  margin-top: 0.75rem;
  display: flex;
  justify-content: center;
  gap: 0.5rem;
}
</style>
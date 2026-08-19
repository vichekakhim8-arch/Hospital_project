<script setup>
defineProps({
  text: { type: String, default: 'Loading…' },
  rows: { type: Number, default: 5 },
})
</script>

<template>
  <div class="loading-state" role="status" aria-live="polite">
    <div class="loader-shell">
      <div class="spinner" aria-hidden="true"></div>
      <p>{{ text }}</p>
    </div>
    <div v-if="rows" class="skeleton-table" aria-hidden="true">
      <div v-for="r in rows" :key="r" class="skeleton skeleton-table-row"></div>
    </div>
  </div>
</template>

<style scoped>
.skeleton-table {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--surface);
}
</style>
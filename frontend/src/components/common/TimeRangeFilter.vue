<script setup>
/**
 * TimeRangeFilter — pill-style time range selector for dashboard headers.
 * Options: "Today" / "This Week" / "This Month" (overridable via `ranges`).
 */
defineProps({
  modelValue: { type: String, default: 'This Week' },
  ranges: { type: Array, default: () => ['Today', 'This Week', 'This Month'] },
})
defineEmits(['update:modelValue'])
</script>

<template>
  <div class="range-switcher" role="group" aria-label="Select dashboard time range">
    <button
      v-for="range in ranges"
      :key="range"
      class="range-btn"
      :class="{ active: modelValue === range }"
      type="button"
      :aria-pressed="modelValue === range"
      @click="$emit('update:modelValue', range)"
    >
      {{ range }}
    </button>
  </div>
</template>

<style scoped>
.range-switcher {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  background: var(--gray-100);
  border-radius: 9999px;
  flex-shrink: 0;
}

.range-btn {
  border: none;
  background: transparent;
  color: var(--text-secondary);
  border-radius: 9999px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: all 0.15s ease;
}

.range-btn:hover {
  background: rgba(37, 99, 235, 0.08);
  color: var(--primary);
}

.range-btn.active {
  background: var(--primary);
  color: #fff;
  box-shadow: 0 2px 8px rgba(37, 99, 235, 0.35);
}

@media (max-width: 480px) {
  .range-btn {
    padding: 7px 12px;
    font-size: 12.5px;
  }
}
</style>

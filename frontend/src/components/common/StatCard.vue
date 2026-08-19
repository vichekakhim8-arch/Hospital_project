<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: [String, Number], default: '' },
  icon: { type: String, default: 'bi bi-circle' },
  color: { type: String, default: 'var(--primary)' },
  change: { type: [String, Number], default: '' },
  trend: { type: String, default: '' },
})
</script>

<template>
  <article class="stat-card">
    <div class="stat-icon" :style="{ background: color }" aria-hidden="true">
      <i :class="icon"></i>
    </div>
    <div class="stat-body">
      <span class="stat-label">{{ label }}</span>
      <strong class="stat-value">{{ value }}</strong>
      <span v-if="change" class="stat-change" :class="trend === 'down' ? 'down' : 'up'">
        <i :class="trend === 'down' ? 'bi bi-arrow-down' : 'bi bi-arrow-up'" aria-hidden="true"></i>
        {{ change }}
      </span>
    </div>
  </article>
</template>
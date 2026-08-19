<script setup>
/**
 * DashboardHeader — standardized single-row top header for all dashboards.
 *
 * ┌──────────────┬───────────────┬────────────────┐
 * │ Greeting     │  range pills  │  quick actions │
 * │ + date       │  (center slot)│  (gap: 12px)   │
 * └──────────────┴───────────────┴────────────────┘
 *
 * - Left:  `title` (greeting) stacked tightly with `subtitle` (date).
 * - Middle: `center` slot — drop a <TimeRangeFilter /> here.
 * - Right: `actions` slot — quick action buttons ("Export", "+ New Patient").
 */
defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <header class="dash-header">
    <div class="dash-heading">
      <h1 class="dash-title">{{ title }}</h1>
      <p v-if="subtitle" class="dash-subtitle">{{ subtitle }}</p>
    </div>

    <div class="dash-center">
      <slot name="center" />
    </div>

    <div class="dash-actions">
      <slot name="actions" />
    </div>
  </header>
</template>

<style scoped>
.dash-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.25rem;
  padding: 16px 24px;
  margin: -24px -24px 24px;
  background: var(--surface);
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow-xs);
  flex-wrap: nowrap;
}

.dash-heading {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dash-title {
  margin: 0;
  font-size: 22px;
  font-weight: 700;
  color: var(--text-strong);
  letter-spacing: -0.02em;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dash-subtitle {
  margin: 0;
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dash-center {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.dash-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

@media (max-width: 991.98px) {
  .dash-header {
    margin: -16px -16px 20px;
    flex-wrap: wrap;
  }
  .dash-center {
    order: 3;
    width: 100%;
    justify-content: flex-start;
  }
  .dash-center :deep(.range-switcher) {
    overflow-x: auto;
    max-width: 100%;
  }
}

@media (max-width: 640px) {
  .dash-header {
    padding: 14px 16px;
    gap: 0.9rem;
  }
  .dash-title {
    font-size: 19px;
  }
  .dash-actions {
    gap: 8px;
  }
}

@media (max-width: 575.98px) {
  .dash-header {
    margin: -12px -12px 18px;
  }
}
</style>

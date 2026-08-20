<template>
  <RouterLink :to="`/departments/${department.id}`" class="department-card">
    <!-- Icon / Emblem -->
    <div class="department-card__icon" :style="{ background: department.color || 'var(--medical-500)' }">
      <i :class="department.icon || 'bi bi-building'" aria-hidden="true"></i>
    </div>

    <!-- Content -->
    <div class="department-card__body">
      <h3 class="department-card__title">{{ department.name }}</h3>
      <p class="department-card__desc">{{ department.description || t('publicViews.departments.fallbackDesc') }}</p>
    </div>

    <!-- Footer: count + arrow -->
    <div class="department-card__footer">
      <span class="department-card__count">
        <i class="bi bi-people" aria-hidden="true"></i>
        {{ department.specialists || '—' }} {{ t('publicViews.departments.specialists') }}
      </span>
      <span class="department-card__arrow" aria-hidden="true">
        <i class="bi bi-arrow-right"></i>
      </span>
    </div>
  </RouterLink>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  department: {
    type: Object,
    required: true,
    validator: (value) => {
      return value.id && value.name
    },
  },
})
</script>

<style scoped>
/* ──────────────────────────────────────────────
   DEPARTMENT CARD
   ────────────────────────────────────────────── */
.department-card {
  display: flex;
  flex-direction: column;
  background: #ffffff;
  border: 1px solid var(--ink-100, #eceef2);
  border-radius: var(--radius, 16px);
  padding: 1.5rem 1.5rem 1.25rem;
  text-decoration: none;
  color: inherit;
  transition: border-color var(--transition), box-shadow var(--transition), transform var(--transition);
  box-shadow: var(--shadow-sm, 0 1px 2px rgba(16, 24, 40, 0.05));
  position: relative;
  overflow: hidden;
  min-height: 180px;
}

/* Hover effect */
.department-card:hover {
  border-color: var(--medical-200, #baddfd);
  box-shadow: var(--shadow-md, 0 4px 12px rgba(16, 24, 40, 0.08));
  transform: translateY(-4px);
}

.department-card:active {
  transform: translateY(0);
}

/* Decorative accent line (top) */
.department-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: var(--department-accent, var(--medical-500, #2a7de1));
  border-radius: var(--radius) var(--radius) 0 0;
  opacity: 0.6;
  transition: opacity var(--transition);
}

.department-card:hover::before {
  opacity: 1;
}

/* ── Icon ── */
.department-card__icon {
  flex-shrink: 0;
  width: 3.25rem;
  height: 3.25rem;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.25rem;
  color: #ffffff;
  margin-bottom: 1rem;
  transition: transform var(--transition);
}

.department-card:hover .department-card__icon {
  transform: scale(1.05);
}

/* ── Body ── */
.department-card__body {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.department-card__title {
  font-family: var(--font-display, 'Playfair Display', Georgia, serif);
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--ink-900, #2a2f3d);
  margin: 0 0 0.35rem 0;
  line-height: 1.3;
}

.department-card__desc {
  font-size: 0.875rem;
  line-height: 1.6;
  color: var(--ink-500, #69748e);
  margin: 0;
  flex: 1;
}

/* ── Footer ── */
.department-card__footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 1rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--ink-100, #eceef2);
}

.department-card__count {
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--ink-400, #8791a8);
  display: flex;
  align-items: center;
  gap: 0.375rem;
}

.department-card__count i {
  font-size: 0.9em;
}

.department-card__arrow {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.75rem;
  height: 1.75rem;
  border-radius: 50%;
  background: var(--medical-50, #f0f7ff);
  color: var(--medical-600, #1a5fc7);
  font-size: 0.875rem;
  transition: background var(--transition), transform var(--transition);
}

.department-card:hover .department-card__arrow {
  background: var(--medical-600, #1a5fc7);
  color: #ffffff;
  transform: translateX(2px);
}

/* ──────────────────────────────────────────────
   DARK MODE OVERRIDES
   ────────────────────────────────────────────── */
.dark .department-card {
  background: #111a2e;
  border-color: #1e293b;
}

.dark .department-card:hover {
  border-color: #334155;
}

.dark .department-card__title {
  color: #e2e8f0;
}

.dark .department-card__desc {
  color: #94a3b8;
}

.dark .department-card__footer {
  border-color: #1e293b;
}

.dark .department-card__count {
  color: #64748b;
}

.dark .department-card__arrow {
  background: #1e293b;
}

/* ──────────────────────────────────────────────
   RESPONSIVE TWEAKS
   ────────────────────────────────────────────── */
@media (max-width: 480px) {
  .department-card {
    padding: 1.25rem 1rem 1rem;
    min-height: 150px;
  }

  .department-card__icon {
    width: 2.75rem;
    height: 2.75rem;
    font-size: 1rem;
    margin-bottom: 0.75rem;
  }

  .department-card__title {
    font-size: 0.95rem;
  }

  .department-card__desc {
    font-size: 0.8rem;
  }

  .department-card__footer {
    margin-top: 0.75rem;
    padding-top: 0.625rem;
  }
}

@media (min-width: 640px) and (max-width: 1023px) {
  .department-card {
    padding: 1.5rem 1.25rem 1.25rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .department-card {
    transition: none;
  }
  .department-card:hover {
    transform: none;
  }
  .department-card__arrow {
    transition: none;
  }
}
</style>
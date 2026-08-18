<script setup>
import { ref } from 'vue'

const props = defineProps({
  variant: {
    type: String,
    default: 'info'
  },
  title: {
    type: String,
    default: ''
  },
  dismissible: {
    type: Boolean,
    default: true
  }
})

const visible = ref(true)

const variantClass = {
  success: 'alert-success',
  danger: 'alert-danger',
  warning: 'alert-warning',
  info: 'alert-info'
}

const close = () => {
  visible.value = false
}
</script>

<template>
  <div v-if="visible" :class="['alert-card', variantClass[props.variant] || 'alert-info']">
    <div class="alert-content">
      <i :class="[
        'bi',
        props.variant === 'success' ? 'bi-check-circle-fill' : '',
        props.variant === 'danger' ? 'bi-exclamation-triangle-fill' : '',
        props.variant === 'warning' ? 'bi-exclamation-circle-fill' : '',
        props.variant === 'info' ? 'bi-info-circle-fill' : ''
      ]" aria-hidden="true"></i>
      <div>
        <strong v-if="title">{{ title }}</strong>
        <slot />
      </div>
    </div>

    <button
      v-if="dismissible"
      type="button"
      class="alert-close"
      @click="close"
      aria-label="Close alert"
    >
      <i class="bi bi-x-lg"></i>
    </button>
  </div>
</template>

<style scoped>
.alert-card {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 0.9rem;
  border-radius: 14px;
  padding: 0.9rem 1rem;
  border: 1px solid transparent;
  box-shadow: 0 8px 28px rgba(15, 23, 42, 0.06);
  margin-bottom: 1rem;
}

.alert-content {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  color: var(--text);
}

.alert-content i {
  margin-top: 0.15rem;
  font-size: 1.1rem;
}

.alert-content strong {
  display: block;
  margin-bottom: 0.2rem;
  color: var(--text-strong);
}

.alert-info {
  background: var(--info-soft);
  border-color: rgba(14, 165, 233, 0.24);
  color: var(--text);
}

.alert-success {
  background: var(--success-soft);
  border-color: rgba(16, 185, 129, 0.2);
}

.alert-warning {
  background: var(--warning-soft);
  border-color: rgba(245, 158, 11, 0.24);
}

.alert-danger {
  background: var(--danger-soft);
  border-color: rgba(239, 68, 68, 0.2);
}

.alert-close {
  border: none;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  padding: 0.2rem;
  border-radius: 8px;
  transition: background 0.2s ease;
}

.alert-close:hover {
  background: rgba(15, 23, 42, 0.04);
}
</style>

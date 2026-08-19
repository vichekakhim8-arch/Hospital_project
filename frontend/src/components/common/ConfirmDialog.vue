<script setup>
import AppModal from './AppModal.vue'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  title: { type: String, default: 'Are you sure?' },
  message: { type: String, default: 'This action cannot be undone.' },
  confirmText: { type: String, default: 'Delete' },
  cancelText: { type: String, default: 'Cancel' },
  tone: { type: String, default: 'danger' },
  loading: { type: Boolean, default: false },
  icon: { type: String, default: 'bi bi-exclamation-triangle' },
})
const emit = defineEmits(['update:modelValue', 'confirm', 'cancel'])

const close = () => {
  if (props.loading) return
  emit('update:modelValue', false)
  emit('cancel')
}
</script>

<template>
  <AppModal :model-value="modelValue" size="sm" :title="title" @update:model-value="(v) => emit('update:modelValue', v)" @close="close">
    <div class="confirm-body">
      <div class="confirm-icon" :class="tone" aria-hidden="true">
        <i :class="icon"></i>
      </div>
      <p>{{ message }}</p>
    </div>
    <template #footer>
      <button type="button" class="btn btn-ghost" :disabled="loading" @click="close">{{ cancelText }}</button>
      <button
        type="button"
        class="btn"
        :class="tone === 'danger' ? 'btn-danger' : 'btn-primary'"
        :disabled="loading"
        @click="$emit('confirm')"
      >
        <span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
        <i v-else class="bi bi-trash" aria-hidden="true"></i>
        {{ confirmText }}
      </button>
    </template>
  </AppModal>
</template>

<style scoped>
.confirm-body {
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
}
.confirm-icon {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
}
.confirm-icon.danger {
  background: var(--danger-soft);
  color: var(--danger);
}
.confirm-icon.warning {
  background: var(--warning-soft);
  color: var(--warning-dark);
}
.confirm-body p {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
  line-height: 1.55;
}
</style>
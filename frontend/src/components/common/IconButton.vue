<script setup>
import { computed } from 'vue'

const props = defineProps({
  icon: { type: String, required: true },
  label: { type: String, required: true },
  tone: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
})
defineEmits(['click'])

const toneClass = computed(() => {
  if (props.tone) return props.tone
  if (props.icon.includes('bi-eye')) return 'info'
  if (props.icon.includes('bi-pencil')) return 'warning'
  if (props.icon.includes('bi-trash')) return 'danger'
  return ''
})
</script>

<template>
  <button
    type="button"
    class="icon-btn"
    :class="toneClass"
    :disabled="disabled"
    :title="label"
    :aria-label="label"
    @click="$emit('click')"
  >
    <i :class="icon" aria-hidden="true"></i>
  </button>
</template>
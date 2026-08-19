<script setup>
import { ref, watch, onMounted } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: 'table' },
  storageKey: { type: String, required: true },
})

const emit = defineEmits(['update:modelValue'])

const STORAGE_KEY = `shms.view.${props.storageKey}`

const view = ref(props.modelValue === 'card' ? 'card' : 'table')

function resolveInitial() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === 'table' || stored === 'card') return stored
  } catch (e) {
    /* localStorage unavailable — fall through to responsive default */
  }
  return typeof window !== 'undefined' && window.innerWidth < 768 ? 'card' : 'table'
}

onMounted(() => {
  view.value = resolveInitial()
  emit('update:modelValue', view.value)
})

function setView(v) {
  view.value = v
}

watch(view, (v) => {
  try {
    localStorage.setItem(STORAGE_KEY, v)
  } catch (e) {
    /* ignore storage errors */
  }
  emit('update:modelValue', v)
})
</script>

<template>
  <div class="view-toggle" role="group" aria-label="Switch view">
    <button
      type="button"
      class="view-toggle-btn"
      :class="{ active: view === 'table' }"
      title="Table view"
      aria-label="Table view"
      aria-pressed="view === 'table'"
      @click="setView('table')"
    >
      <i class="bi bi-table" aria-hidden="true"></i>
      <span>Table</span>
    </button>
    <button
      type="button"
      class="view-toggle-btn"
      :class="{ active: view === 'card' }"
      title="Card view"
      aria-label="Card view"
      aria-pressed="view === 'card'"
      @click="setView('card')"
    >
      <i class="bi bi-grid-3x3-gap" aria-hidden="true"></i>
      <span>Card</span>
    </button>
  </div>
</template>
<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  label: { type: String, default: 'Date' },
})
const emit = defineEmits(['update:modelValue'])
</script>

<template>
  <div class="date-filter" role="group" :aria-label="`Filter by ${label.toLowerCase()}`">
    <i class="bi bi-calendar3" aria-hidden="true"></i>
    <input
      type="date"
      class="form-control"
      :value="modelValue"
      :aria-label="label"
      @input="emit('update:modelValue', $event.target.value)"
    />
    <button
      v-if="modelValue"
      type="button"
      class="date-clear"
      :aria-label="`Clear ${label.toLowerCase()} filter`"
      title="Clear date filter"
      @click="emit('update:modelValue', '')"
    >
      <i class="bi bi-x-lg" aria-hidden="true"></i>
    </button>
  </div>
</template>
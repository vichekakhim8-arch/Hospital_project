<script setup>
defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: 'Search…' },
  label: { type: String, default: 'Search' },
  icon: { type: String, default: 'bi bi-search' },
})
defineEmits(['update:modelValue'])
</script>

<template>
  <div class="search-bar">
    <i :class="icon" aria-hidden="true"></i>
    <input
      class="form-control"
      type="search"
      :placeholder="placeholder"
      :value="modelValue"
      :aria-label="label"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>
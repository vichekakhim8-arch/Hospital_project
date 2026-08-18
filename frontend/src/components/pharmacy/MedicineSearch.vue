<script setup>
defineProps({
  value: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:value'])
</script>

<template>
  <div class="search-box">
    <i class="bi bi-search"></i>
    <input
      :value="value"
      type="search"
      placeholder="Search medicines, brands, or categories"
      @input="emit('update:value', $event.target.value)"
    />
  </div>
</template>

<style scoped>
.search-box {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.8rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
}

.search-box i {
  color: var(--text-muted);
}

.search-box input {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--text-strong);
  font: inherit;
  outline: none;
}
</style>

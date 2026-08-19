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
    <i class="bi bi-search" aria-hidden="true"></i>
    <input
      :value="value"
      type="search"
      placeholder="Search medicines, brands, or categories"
      aria-label="Search medicines, brands, or categories"
      @input="emit('update:value', $event.target.value)"
    />
  </div>
</template>

<style scoped>
.search-box {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  height: 42px;
  padding: 0 0.85rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  transition: border-color var(--transition), box-shadow var(--transition);
}

.search-box:focus-within {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-soft);
}

.search-box i {
  color: var(--gray-400);
  font-size: 0.9rem;
}

.search-box input {
  width: 100%;
  height: 100%;
  border: none;
  background: transparent;
  color: var(--text-strong);
  font: inherit;
  font-size: 14px;
  outline: none;
}

.search-box input::placeholder {
  color: var(--gray-400);
}
</style>

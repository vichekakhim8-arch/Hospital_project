<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentPage: {
    type: Number,
    default: 1
  },
  totalPages: {
    type: Number,
    default: 1
  },
  maxVisible: {
    type: Number,
    default: 5
  }
})

const emit = defineEmits(['change'])

const pages = computed(() => {
  const pagesArray = []
  const half = Math.floor(props.maxVisible / 2)

  let start = Math.max(1, props.currentPage - half)
  let end = Math.min(props.totalPages, start + props.maxVisible - 1)

  if (end - start + 1 < props.maxVisible) {
    start = Math.max(1, end - props.maxVisible + 1)
  }

  for (let page = start; page <= end; page += 1) {
    pagesArray.push(page)
  }

  return pagesArray
})

const changePage = (page) => {
  if (page < 1 || page > props.totalPages || page === props.currentPage) return
  emit('change', page)
}
</script>

<template>
  <nav v-if="totalPages > 1" class="pagination" aria-label="Pagination">
    <button
      type="button"
      :disabled="currentPage === 1"
      class="page-btn"
      @click="changePage(currentPage - 1)"
    >
      <i class="bi bi-chevron-left"></i>
    </button>

    <button
      v-for="page in pages"
      :key="page"
      type="button"
      :class="['page-btn', { active: page === currentPage }]"
      @click="changePage(page)"
    >
      {{ page }}
    </button>

    <button
      type="button"
      :disabled="currentPage === totalPages"
      class="page-btn"
      @click="changePage(currentPage + 1)"
    >
      <i class="bi bi-chevron-right"></i>
    </button>
  </nav>
</template>

<style scoped>
.pagination {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  flex-wrap: wrap;
}

.page-btn {
  min-width: 36px;
  height: 36px;
  padding: 0 0.75rem;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  transition: all 0.2s ease;
}

.page-btn:hover:not(:disabled) {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-soft);
}

.page-btn.active {
  background: var(--primary-gradient);
  border-color: transparent;
  color: #fff;
  box-shadow: 0 8px 16px rgba(42, 125, 225, 0.22);
}

.page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
</style>

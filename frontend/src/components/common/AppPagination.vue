<script setup>
import { computed } from 'vue'

const props = defineProps({
  currentPage: { type: Number, default: 1 },
  totalPages: { type: Number, default: 1 },
  maxVisible: { type: Number, default: 5 },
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
      class="page-btn nav-btn"
      aria-label="Previous page"
      @click="changePage(currentPage - 1)"
    >
      <i class="bi bi-chevron-left" aria-hidden="true"></i>
      <span>Previous</span>
    </button>

    <button
      v-for="page in pages"
      :key="page"
      type="button"
      :class="['page-btn', { active: page === currentPage }]"
      :aria-label="`Go to page ${page}`"
      :aria-current="page === currentPage ? 'page' : null"
      @click="changePage(page)"
    >
      {{ page }}
    </button>

    <button
      type="button"
      :disabled="currentPage === totalPages"
      class="page-btn nav-btn"
      aria-label="Next page"
      @click="changePage(currentPage + 1)"
    >
      <span>Next</span>
      <i class="bi bi-chevron-right" aria-hidden="true"></i>
    </button>
  </nav>
</template>
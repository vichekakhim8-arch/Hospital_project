<script setup>
import { ref, watch, onMounted } from 'vue'
import SearchInput from './SearchInput.vue'
import CardThemeSwitcher from './CardThemeSwitcher.vue'

/**
 * DashboardToolbar — single-row control bar positioned directly above the
 * metric-card grid on every dashboard.
 *
 *   [ Search input ]  [ Category ⌄ ]   [ grid|list toggle ] [ Card Colors ⌄ ]
 *         └───────────┘  └──────────────────────────────────────┘
 *        left             middle                                  right
 *
 * - Search filters the stat cards (label / value).
 * - Category filters by the cards' `group` (list built from `categories`).
 * - The view toggle switches the grid between multi-column and single-column.
 * - "Card Colors" is the compact per-card color dropdown.
 */
const props = defineProps({
  search: { type: String, default: '' },
  category: { type: String, default: 'All' },
  categories: { type: Array, default: () => ['All'] },
  view: { type: String, default: 'grid' }, // 'grid' | 'list'
  viewStorageKey: { type: String, default: 'dashboard-view' },
  searchPlaceholder: { type: String, default: 'Search cards…' },
  categoryLabel: { type: String, default: 'Categories' },
})

const emit = defineEmits(['update:search', 'update:category', 'update:view'])

const view = ref(props.view === 'list' ? 'list' : 'grid')

function resolveInitialView() {
  try {
    const stored = localStorage.getItem(`shms.view.${props.viewStorageKey}`)
    if (stored === 'grid' || stored === 'list') return stored
  } catch {
    /* storage unavailable — fall through to default */
  }
  return 'grid'
}

onMounted(() => {
  view.value = resolveInitialView()
  emit('update:view', view.value)
})

function setView(v) {
  view.value = v
}

watch(view, (v) => {
  try {
    localStorage.setItem(`shms.view.${props.viewStorageKey}`, v)
  } catch {
    /* ignore storage errors */
  }
  emit('update:view', v)
})
</script>

<template>
  <div class="dash-toolbar">
    <SearchInput
      :model-value="search"
      :placeholder="searchPlaceholder"
      label="Search dashboard cards"
      class="toolbar-search"
      @update:model-value="emit('update:search', $event)"
    />

    <div class="toolbar-category">
      <select
        class="form-select"
        :value="category"
        :aria-label="`Filter by ${categoryLabel.toLowerCase()}`"
        @change="emit('update:category', $event.target.value)"
      >
        <option v-for="cat in categories" :key="cat" :value="cat">
          {{ cat === 'All' ? `All ${categoryLabel}` : cat }}
        </option>
      </select>
    </div>

    <div class="toolbar-right">
      <div class="view-toggle" role="group" aria-label="Switch metric card view">
        <button
          type="button"
          class="view-toggle-btn"
          :class="{ active: view === 'grid' }"
          title="Grid view"
          aria-label="Grid view"
          aria-pressed="view === 'grid'"
          @click="setView('grid')"
        >
          <i class="bi bi-grid-3x3-gap" aria-hidden="true"></i>
          <span>Grid</span>
        </button>
        <button
          type="button"
          class="view-toggle-btn"
          :class="{ active: view === 'list' }"
          title="List view"
          aria-label="List view"
          aria-pressed="view === 'list'"
          @click="setView('list')"
        >
          <i class="bi bi-list-ul" aria-hidden="true"></i>
          <span>List</span>
        </button>
      </div>

      <CardThemeSwitcher />
    </div>
  </div>
</template>

<style scoped>
.dash-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.toolbar-search {
  flex: 1;
  min-width: 200px;
  max-width: 340px;
}

.toolbar-category {
  flex-shrink: 0;
}

.toolbar-category .form-select {
  width: auto;
  min-width: 170px;
  height: 42px;
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-left: auto;
  flex-wrap: wrap;
}

@media (max-width: 768px) {
  .toolbar-search {
    max-width: none;
  }
  .toolbar-right {
    margin-left: 0;
  }
}
</style>

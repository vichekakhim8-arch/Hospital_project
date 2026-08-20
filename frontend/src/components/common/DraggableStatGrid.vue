<script setup>
import { ref, watch, computed, onMounted, onBeforeUnmount, nextTick } from 'vue'
import Sortable from 'sortablejs'
import { useCardThemeStore } from '../../stores/cardThemeStore'

/**
 * DraggableStatGrid — standardized, draggable, persistent metric-card grid.
 *
 * Layout standards:
 * - Unified responsive grid: repeat(auto-fit, minmax(240px, 1fr)), gap 16px.
 * - Card top content (icon badge, title, drag handle "⠿") sits on ONE line
 *   with `display: flex; justify-content: space-between; align-items: center`.
 * - Card containers are always white (#ffffff) with subtle borders; the
 *   selected color ONLY tints the icon container via `--card-icon-bg`.
 *
 * Behavior:
 * - SortableJS is restricted to the `.drag-handle` grip.
 * - Card order and per-card icon colors persist to localStorage.
 * - `view="list"` renders the cards in a single column (toolbar toggle).
 */
const props = defineProps({
  cards: { type: Array, required: true }, // [{ id, label, value, icon, color, change, trend, group? }]
  storageKey: { type: String, default: 'dashboard-card-order' },
  view: { type: String, default: 'grid' }, // 'grid' | 'list'
  search: { type: String, default: '' }, // toolbar search query (filters by label/value)
})

const theme = useCardThemeStore()
theme.load()

const gridRef = ref(null)
const ordered = ref([])
let sortable = null

/* ── Per-card icon colors (only the icon container is tinted) ── */
const customColor = (cardId) => theme.colorOf(props.storageKey, cardId)
const cardStyle = (cardId) => {
  const hex = customColor(cardId)
  if (!hex) return null
  return { '--card-icon-bg': hex }
}

/* Register this page's cards so the "Card Colors" dropdown can list them. */
function syncRegistration() {
  theme.register(
    props.storageKey,
    props.cards.map((card) => ({
      id: card.id,
      label: card.label,
      group: card.group,
      color: card.color,
    }))
  )
}

/** Re-apply the saved layout (if any) from localStorage, appending unknown cards. */
function loadOrder() {
  ordered.value = [...props.cards]
  try {
    const saved = JSON.parse(localStorage.getItem(props.storageKey))
    if (Array.isArray(saved) && saved.length) {
      const byId = new Map(props.cards.map((card) => [card.id, card]))
      const restored = saved.map((id) => byId.get(id)).filter(Boolean)
      props.cards.forEach((card) => {
        if (!restored.includes(card)) restored.push(card)
      })
      ordered.value = restored
    }
  } catch {
    /* corrupted storage — fall back to default order */
  }
}

/** Persist the current card order (source of truth after SortableJS moves nodes). */
function saveOrder() {
  const ids = ordered.value.map((card) => card.id)
  localStorage.setItem(props.storageKey, JSON.stringify(ids))
}

/* Keep order + registration in sync when the cards change (e.g. time-range switch). */
watch(
  () => props.cards,
  () => {
    loadOrder()
    syncRegistration()
  },
  { immediate: true }
)

onMounted(async () => {
  await nextTick()
  if (!gridRef.value) return

  sortable = Sortable.create(gridRef.value, {
    handle: '.drag-handle', // drag only via the handle grip
    animation: 150, // smooth move animations
    ghostClass: 'sortable-ghost', // dashed placeholder at the drop position
    dragClass: 'sortable-drag', // elevated clone following the cursor
    onEnd() {
      // Sync the reactive list with the DOM order (search-filtered cards keep
      // their place at the tail so the persisted layout is never clobbered).
      const ids = [...gridRef.value.children].map((el) => el.dataset.id)
      const byId = new Map(ordered.value.map((card) => [card.id, card]))
      const visible = ids.map((id) => byId.get(id)).filter(Boolean)
      if (props.search) {
        const visibleIds = new Set(visible.map((card) => card.id))
        ordered.value = [...visible, ...ordered.value.filter((card) => !visibleIds.has(card.id))]
      } else {
        ordered.value = visible
      }
      saveOrder()
    },
  })
})

onBeforeUnmount(() => {
  if (sortable) sortable.destroy()
  theme.unregister(props.storageKey)
})

/* ── Toolbar integration: search + category filters (handled by parent) ── */
const visibleCards = computed(() =>
  props.search
    ? ordered.value.filter((card) =>
        `${card.label} ${card.value}`.toLowerCase().includes(props.search.toLowerCase())
      )
    : ordered.value
)
</script>

<template>
  <div
    ref="gridRef"
    class="drag-grid"
    :class="{ 'is-list': view === 'list' }"
    role="group"
    aria-label="Dashboard metric cards"
  >
    <article
      v-for="card in visibleCards"
      :key="card.id"
      class="drag-card"
      :data-id="card.id"
      :style="cardStyle(card.id)"
    >
      <div class="drag-card-top">
        <div class="stat-icon" :style="{ '--card-icon-bg': customColor(card.id) || card.color }" aria-hidden="true">
          <i :class="card.icon"></i>
        </div>
        <span class="stat-label">{{ card.label }}</span>
        <button class="drag-handle" type="button" title="Drag to reorder" aria-label="Drag to reorder">⠿</button>
      </div>

      <strong class="stat-value">{{ card.value }}</strong>

      <span v-if="card.change" class="stat-change" :class="card.trend === 'down' ? 'down' : 'up'">
        <i :class="card.trend === 'down' ? 'bi bi-arrow-down' : 'bi bi-arrow-up'" aria-hidden="true"></i>
        {{ card.change }}
      </span>
    </article>
  </div>
</template>

<style scoped>
/* ── Standardized responsive grid row ── */
.drag-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 1.25rem;
}

/* Single-column layout used by the toolbar's "List" view toggle */
.drag-grid.is-list {
  grid-template-columns: 1fr;
}
.drag-grid.is-list .drag-card {
  min-height: 0;
  padding: 1rem 1.25rem;
}
.drag-grid.is-list .stat-value {
  font-size: 22px;
}

/* ── Card: always white with a subtle border; color lives on the icon only ── */
.drag-card {
  --card-icon-bg: var(--primary);
  position: relative;
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1.25rem 1.5rem;
  min-height: 128px;
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition), border-color var(--transition), transform 0.15s ease;
  touch-action: none; /* needed for pointer-based dragging on touch devices */
}

.drag-card:hover {
  box-shadow: var(--shadow);
  border-color: var(--gray-300);
}

/* ── Top content: icon badge, title and drag handle on one aligned line ── */
.drag-card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.65rem;
}

.stat-icon {
  --card-icon-bg: var(--primary);
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 11px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.15rem;
  background: var(--card-icon-bg);
  box-shadow: 0 4px 10px rgba(15, 23, 42, 0.12);
  transition: background 0.3s ease;
  flex-shrink: 0;
}

.stat-label {
  flex: 1;
  min-width: 0;
  font-size: 13px;
  color: var(--text-secondary);
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.stat-value {
  display: block;
  margin-top: 0.9rem;
  font-size: 27px;
  font-weight: 700;
  color: var(--text-strong);
  line-height: 1.15;
  letter-spacing: -0.01em;
}

.stat-change {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  margin-top: 0.6rem;
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 50px;
}
.stat-change.up { color: var(--success-dark); background: var(--success-soft); }
.stat-change.down { color: var(--danger-dark); background: var(--danger-soft); }

/* ── Drag handle (six-dot grip, aligned right in the top row) ── */
.drag-handle {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 7px;
  background: transparent;
  color: var(--text-muted);
  font-size: 1.05rem;
  cursor: grab;
  transition: background var(--transition), color var(--transition);
  flex-shrink: 0;
}

.drag-handle:hover {
  background: var(--primary-soft);
  color: var(--primary);
}

.drag-handle:active {
  cursor: grabbing;
}

/* ── Ghost placeholder: dashed outline, faded — flows inside the grid so
      cards can never overlap or break the grid boundaries ── */
.sortable-ghost {
  opacity: 0.35;
  background: var(--primary-soft);
  border: 2px dashed var(--primary);
  box-shadow: none;
}

/* ── Dragged card: elevated clone following the cursor ── */
.sortable-drag {
  z-index: 9999;
  cursor: grabbing;
  box-shadow: 0 18px 40px rgba(15, 23, 42, 0.2);
  border-color: var(--primary-soft-2);
  transform: scale(1.03);
}

@media (max-width: 640px) {
  .drag-grid {
    grid-template-columns: repeat(2, minmax(140px, 1fr));
  }
  .drag-grid.is-list {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .drag-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useCardThemeStore, resolveColor } from '../../stores/cardThemeStore'

/**
 * CardThemeSwitcher — "Card Colors" dropdown.
 *
 * Lists the stat cards of the current page (grouped by `card.group`) and lets
 * the user tint each card individually:
 * - 3 preset swatches (Blue / Emerald / Dark Slate) per card row.
 * - A "+" custom circle opens a small popover color picker on demand.
 * - Each choice updates ONLY that card's icon badge + subtle accent border,
 *   is persisted in localStorage (per page + card) and re-applied on reload.
 */

const PRESETS = [
  { label: 'Medical blue', value: '#0284c7' },
  { label: 'Medical teal', value: '#0d9488' },
  { label: 'Dark slate', value: '#334155' },
]

const store = useCardThemeStore()
store.load()

const open = ref(false)
const triggerRef = ref(null)

/* ── Dropdown content: cards grouped by their `group` label ── */
const sections = computed(() => {
  const order = []
  const map = new Map()
  for (const [scope, cards] of Object.entries(store.scopes)) {
    for (const card of cards) {
      const label = card.group || 'Overview'
      const key = `${scope}::${label}`
      if (!map.has(key)) {
        map.set(key, { key, label, items: [] })
        order.push(key)
      }
      map.get(key).items.push(card)
    }
  }
  return order.map((key) => map.get(key))
})

const hasCards = computed(() => sections.value.length > 0)

const currentColor = (card) => store.colorOf(card.scope, card.id) || resolveColor(card.color)
const isCustom = (card) => Boolean(store.colorOf(card.scope, card.id))

const hasCustom = computed(() =>
  sections.value.some((section) => section.items.some((card) => isCustom(card)))
)

function applyPreset(card, value) {
  store.setColor(card.scope, card.id, value)
}
function resetCard(card) {
  store.setColor(card.scope, card.id, null)
}
function resetAll() {
  sections.value.forEach((section) =>
    section.items.forEach((card) => store.setColor(card.scope, card.id, null))
  )
  closePicker()
}

/* ── Custom color popover (opens only on demand, anchored to the "+" circle) ── */
const picker = ref(null) // { key, left, top }
const pickerAnchor = ref(null)
const pickerRef = ref(null)

const pickerKey = (card) => `${card.scope}::${card.id}`

const findCard = (key) => {
  for (const section of sections.value) {
    for (const card of section.items) {
      if (pickerKey(card) === key) return card
    }
  }
  return null
}

const pickerCard = computed(() => (picker.value ? findCard(picker.value.key) : null))
const pickerHex = computed(() => (pickerCard.value ? currentColor(pickerCard.value) : '#000000'))

function togglePicker(event, card) {
  if (picker.value && picker.value.key === pickerKey(card)) {
    closePicker()
    return
  }
  pickerAnchor.value = event.currentTarget
  picker.value = { key: pickerKey(card), left: 0, top: 0 }
  positionPicker()
}

function positionPicker() {
  if (!picker.value || !pickerAnchor.value) return
  const rect = pickerAnchor.value.getBoundingClientRect()
  const W = 232
  const H = 76
  picker.value.left = Math.max(12, Math.min(rect.right - W, window.innerWidth - W - 12))
  picker.value.top = rect.bottom + H + 16 > window.innerHeight ? rect.top - H - 16 : rect.bottom + 10
}

function onCustomInput(event, card) {
  const hex = event.target.value
  if (/^#[0-9a-f]{6}$/i.test(hex)) store.setColor(card.scope, card.id, hex)
}

function onHexInput(event, card) {
  const hex = String(event.target.value || '').trim()
  const normalized = hex.startsWith('#') ? hex : `#${hex}`
  if (/^#[0-9a-f]{6}$/i.test(normalized)) {
    store.setColor(card.scope, card.id, normalized)
    event.target.value = normalized.toUpperCase()
  }
}

function closePicker() {
  picker.value = null
  pickerAnchor.value = null
}

/* ── Open/close behavior ── */
function toggleOpen() {
  open.value = !open.value
  if (!open.value) closePicker()
}

function onDocClick(e) {
  const inside = triggerRef.value?.contains(e.target)
  const inPicker = pickerRef.value?.contains(e.target)
  if (!inside && !inPicker) {
    if (open.value) open.value = false
    closePicker()
  }
}

function onKeydown(e) {
  if (e.key === 'Escape') {
    if (picker.value) closePicker()
    else open.value = false
  }
}

function onReposition() {
  if (picker.value) positionPicker()
}

onMounted(() => {
  window.addEventListener('scroll', onReposition, true)
  window.addEventListener('resize', onReposition)
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onReposition, true)
  window.removeEventListener('resize', onReposition)
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<template>
  <div ref="triggerRef" class="cc" :class="{ open }">
    <button
      type="button"
      class="cc-trigger"
      @click="toggleOpen"
      :aria-expanded="open"
      aria-haspopup="true"
      title="Card Colors"
    >
      <i class="bi bi-palette" aria-hidden="true"></i>
      <span class="cc-label">Card Colors</span>
      <span v-if="hasCustom" class="cc-dot" aria-hidden="true"></span>
      <i class="bi cc-caret" :class="open ? 'bi-chevron-up' : 'bi-chevron-down'" aria-hidden="true"></i>
    </button>

    <div class="cc-panel" role="menu" aria-label="Card color settings">
      <div class="cc-panel-head">
        <span class="cc-panel-title">Card Colors</span>
        <button v-if="hasCustom" type="button" class="cc-reset-all" @click="resetAll">Reset all</button>
      </div>

      <div class="cc-panel-body">
        <template v-if="hasCards">
          <div v-for="section in sections" :key="section.key" class="cc-section">
            <div class="cc-section-label">{{ section.label }}</div>

            <div v-for="card in section.items" :key="card.id" class="cc-row">
              <span class="cc-row-name" :title="card.label">{{ card.label }}</span>

              <div class="cc-swatches" role="group" :aria-label="`Color for ${card.label}`">
                <button
                  v-for="preset in PRESETS"
                  :key="preset.value"
                  type="button"
                  class="cc-swatch"
                  :class="{ active: currentColor(card) === preset.value }"
                  :style="{ '--sw': preset.value }"
                  :title="preset.label"
                  :aria-label="preset.label"
                  @click="applyPreset(card, preset.value)"
                ></button>

                <button
                  type="button"
                  class="cc-swatch cc-custom"
                  :class="{
                    active: isCustom(card),
                    open: picker && picker.key === pickerKey(card),
                  }"
                  :style="isCustom(card) ? { '--sw': currentColor(card) } : null"
                  :title="isCustom(card) ? 'Custom color' : 'Pick a custom color'"
                  @click.stop="togglePicker($event, card)"
                >
                  <i class="bi" :class="isCustom(card) ? 'bi-check2' : 'bi-plus-lg'" aria-hidden="true"></i>
                </button>
              </div>
            </div>
          </div>
        </template>

        <div v-else class="cc-empty">
          <i class="bi bi-layout-text-window" aria-hidden="true"></i>
          No stat cards on this page.
        </div>
      </div>

      <div class="cc-panel-foot">Saved automatically for this page</div>
    </div>

    <Teleport to="body">
      <div
        v-if="pickerCard"
        ref="pickerRef"
        class="cc-picker"
        :style="{ left: picker.left + 'px', top: picker.top + 'px' }"
        @click.stop
      >
        <input
          type="color"
          class="cc-picker-input"
          :value="pickerHex"
          @input="onCustomInput($event, pickerCard)"
          aria-label="Pick a custom color"
        />
        <div class="cc-picker-side">
          <input
            type="text"
            class="cc-picker-hex"
            :value="pickerHex"
            @input="onHexInput($event, pickerCard)"
            spellcheck="false"
            aria-label="Custom color hex value"
          />
          <button type="button" class="cc-picker-reset" @click="resetCard(pickerCard)">Reset to default</button>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<style scoped>
.cc {
  position: relative;
  flex-shrink: 0;
}

/* ── Trigger ── */
.cc-trigger {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  height: 40px;
  padding: 0 0.75rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: var(--shadow-xs);
  transition: all var(--transition);
  white-space: nowrap;
}
.cc-trigger:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-soft);
}
.cc-trigger > .bi-palette { color: var(--text-muted); }
.cc-trigger:hover > .bi-palette { color: var(--primary); }
.cc-caret { font-size: 0.7rem; opacity: 0.8; }

.cc-dot {
  width: 7px;
  height: 7px;
  min-width: 7px;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-soft);
}

/* ── Panel ── */
.cc-panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 320px;
  min-width: 280px;
  max-width: calc(100vw - 24px);
  box-sizing: border-box;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 14px;
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.08);
  z-index: 1050;
  overflow: hidden;
  animation: ccIn 0.16s ease;
}
.cc:not(.open) .cc-panel { display: none; }

.cc-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0.75rem 0.85rem 0.4rem;
}
.cc-panel-title {
  min-width: 0;
  flex: 1;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-strong);
  white-space: nowrap;
}
.cc-reset-all {
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
  white-space: nowrap;
  flex-shrink: 0;
  transition: color 0.15s ease, background 0.15s ease;
}
.cc-reset-all:hover {
  color: var(--danger);
  background: var(--danger-soft);
}

.cc-panel-body {
  max-height: 400px;
  overflow-y: auto;
  padding: 0.15rem 0.4rem 0.5rem;
}

/* ── Sections & rows ── */
.cc-section-label {
  font-size: 10.5px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.8px;
  color: var(--text-muted);
  padding: 0.6rem 0.5rem 0.25rem;
}

.cc-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0.4rem 0.5rem;
  border-radius: 8px;
  transition: background 0.15s ease;
}
.cc-row:hover { background: var(--hover-bg); }

.cc-row-name {
  flex: 1;
  min-width: 0;
  white-space: nowrap;
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text);
}

.cc-swatches {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 8px;
  flex-shrink: 0;
}

/* ── Swatches ── */
.cc-swatch {
  --sw: #64748b;
  position: relative;
  width: 18px;
  height: 18px;
  padding: 0;
  border: none;
  border-radius: 50%;
  background: var(--sw);
  cursor: pointer;
  box-shadow: inset 0 0 0 1px rgba(15, 23, 42, 0.12);
  transition: transform 0.15s ease, box-shadow 0.15s ease;
}
.cc-swatch:hover { transform: scale(1.12); }
.cc-swatch.active {
  transform: scale(1.05);
  box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--sw);
}

.cc-swatch.cc-custom {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: var(--surface);
  border: 1px dashed var(--gray-300);
  box-shadow: none;
  color: var(--text-muted);
}
.cc-swatch.cc-custom:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-soft);
}
.cc-swatch.cc-custom.active {
  background: var(--sw);
  border: none;
  box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--sw);
}
.cc-swatch.cc-custom.active i {
  color: #fff;
  font-size: 0.72rem;
  text-shadow: 0 1px 2px rgba(15, 23, 42, 0.35);
}
.cc-swatch.cc-custom.open { box-shadow: 0 0 0 2px var(--surface), 0 0 0 4px var(--primary-soft-2); }
.cc-swatch i { font-size: 0.78rem; line-height: 1; pointer-events: none; }

/* ── Empty state ── */
.cc-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 1.5rem 1rem 1.25rem;
  color: var(--text-muted);
  font-size: 13px;
  text-align: center;
}
.cc-empty i { font-size: 1.4rem; color: var(--gray-300); }

.cc-panel-foot {
  padding: 0.45rem 0.85rem 0.65rem;
  border-top: 1px solid var(--gray-100);
  font-size: 11px;
  color: var(--text-muted);
  text-align: center;
}

/* ── Custom color popover (teleported to body) ── */
.cc-picker {
  position: fixed;
  z-index: 2000;
  width: 232px;
  display: flex;
  gap: 0.7rem;
  padding: 0.7rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
  animation: ccIn 0.14s ease;
}
.cc-picker-input {
  width: 46px;
  height: 46px;
  min-width: 46px;
  padding: 0;
  border: none;
  background: none;
  cursor: pointer;
}
.cc-picker-input::-webkit-color-swatch-wrapper { padding: 2px; }
.cc-picker-input::-webkit-color-swatch {
  border-radius: 10px;
  border: 1px solid var(--border);
}
.cc-picker-side {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  flex: 1;
  min-width: 0;
}
.cc-picker-hex {
  width: 100%;
  height: 32px;
  padding: 0 0.6rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface-2);
  font-family: var(--font-mono);
  font-size: 12.5px;
  font-weight: 600;
  color: var(--text-strong);
  text-transform: uppercase;
  outline: none;
  transition: border-color 0.15s ease, box-shadow 0.15s ease;
}
.cc-picker-hex:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 3px var(--primary-soft);
}
.cc-picker-reset {
  align-self: flex-start;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  padding: 2px 6px;
  border-radius: 6px;
}
.cc-picker-reset:hover {
  color: var(--danger);
  background: var(--danger-soft);
}

@keyframes ccIn {
  from { opacity: 0; transform: translateY(-5px); }
  to { opacity: 1; transform: translateY(0); }
}

@media (max-width: 640px) {
  .cc-label { display: none; }
  .cc-trigger { padding: 0 0.6rem; }
  .cc-panel {
    right: 0;
    left: auto;
    width: min(320px, calc(100vw - 24px));
    min-width: min(280px, calc(100vw - 24px));
  }
}
</style>

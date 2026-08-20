<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'

/**
 * TimeRangeFilter — accessible custom dropdown for dashboard headers.
 * The component keeps the existing v-model contract while avoiding native
 * select popups, whose browser-specific styling cannot match the interface.
 */
const props = defineProps({
  modelValue: { type: String, default: 'This Month' },
  ranges: { type: Array, default: () => ['Today', 'Yesterday', 'This Month', 'Last Month', 'This Year', 'Last Year'] },
})

const emit = defineEmits(['update:modelValue'])
const rootRef = ref(null)
const triggerRef = ref(null)
const menuRef = ref(null)
const isOpen = ref(false)
const focusedIndex = ref(-1)
const menuId = `time-range-menu-${Math.random().toString(36).slice(2, 9)}`

const selectedRange = computed(() => props.ranges.includes(props.modelValue) ? props.modelValue : props.ranges[0])
const selectedIndex = computed(() => props.ranges.indexOf(selectedRange.value))

function openMenu(index = selectedIndex.value) {
  isOpen.value = true
  focusedIndex.value = index >= 0 ? index : 0
  nextTick(() => menuRef.value?.focus())
}

function closeMenu() {
  isOpen.value = false
  focusedIndex.value = -1
}

function toggleMenu() {
  if (isOpen.value) closeMenu()
  else openMenu()
}

function selectRange(range) {
  emit('update:modelValue', range)
  closeMenu()
  nextTick(() => triggerRef.value?.focus())
}

function moveFocus(direction) {
  const count = props.ranges.length
  if (!count) return
  focusedIndex.value = (focusedIndex.value + direction + count) % count
}

function handleTriggerKeydown(event) {
  if (['ArrowDown', 'ArrowRight'].includes(event.key)) {
    event.preventDefault()
    openMenu(selectedIndex.value >= 0 ? selectedIndex.value : 0)
  } else if (['ArrowUp', 'ArrowLeft'].includes(event.key)) {
    event.preventDefault()
    openMenu(selectedIndex.value >= 0 ? selectedIndex.value : props.ranges.length - 1)
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    toggleMenu()
  }
}

function handleMenuKeydown(event) {
  if (event.key === 'ArrowDown' || event.key === 'ArrowRight') {
    event.preventDefault()
    moveFocus(1)
  } else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') {
    event.preventDefault()
    moveFocus(-1)
  } else if (event.key === 'Home') {
    event.preventDefault()
    focusedIndex.value = 0
  } else if (event.key === 'End') {
    event.preventDefault()
    focusedIndex.value = props.ranges.length - 1
  } else if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault()
    if (focusedIndex.value >= 0) selectRange(props.ranges[focusedIndex.value])
  } else if (event.key === 'Escape' || event.key === 'Tab') {
    closeMenu()
    nextTick(() => triggerRef.value?.focus())
  }
}

function handleDocumentClick(event) {
  if (isOpen.value && !rootRef.value?.contains(event.target)) closeMenu()
}

onMounted(() => document.addEventListener('click', handleDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', handleDocumentClick))
</script>

<template>
  <div ref="rootRef" class="range-select-wrap">
    <button
      ref="triggerRef"
      class="range-trigger"
      type="button"
      aria-label="Select dashboard time range"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :aria-controls="menuId"
      @click="toggleMenu"
      @keydown="handleTriggerKeydown"
    >
      <span>{{ selectedRange }}</span>
      <i class="bi bi-chevron-down range-chevron" :class="{ open: isOpen }" aria-hidden="true"></i>
    </button>

    <Transition name="range-menu">
      <div
        v-if="isOpen"
        ref="menuRef"
        :id="menuId"
        class="range-menu"
        role="listbox"
        tabindex="-1"
        :aria-label="`Time range options, ${selectedRange} selected`"
        @keydown="handleMenuKeydown"
      >
        <button
          v-for="(range, index) in ranges"
          :key="range"
          type="button"
          class="range-option"
          :class="{ selected: selectedRange === range, focused: focusedIndex === index }"
          role="option"
          :aria-selected="selectedRange === range"
          @mouseenter="focusedIndex = index"
          @click="selectRange(range)"
        >
          <span>{{ range }}</span>
          <i v-if="selectedRange === range" class="bi bi-check2 range-check" aria-hidden="true"></i>
        </button>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.range-select-wrap {
  position: relative;
  flex-shrink: 0;
  max-width: 100%;
}

.range-trigger {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  min-width: 152px;
  height: 40px;
  padding: 0 14px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface);
  color: var(--text-secondary);
  box-shadow: var(--shadow-xs);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color var(--transition), box-shadow var(--transition), color var(--transition);
}

.range-trigger:hover {
  border-color: var(--primary-light);
  color: var(--primary);
  box-shadow: 0 4px 10px rgba(2, 132, 199, 0.1);
}

.range-trigger:focus-visible {
  border-color: var(--primary);
  outline: 3px solid var(--primary-soft-2);
  outline-offset: 2px;
  box-shadow: 0 0 0 1px var(--primary);
}

.range-chevron {
  color: var(--text-muted);
  font-size: 11px;
  transition: transform var(--transition), color var(--transition);
}

.range-chevron.open {
  color: var(--primary);
  transform: rotate(180deg);
}

.range-menu {
  position: absolute;
  z-index: 30;
  top: calc(100% + 6px);
  right: 0;
  min-width: 100%;
  padding: 6px;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: #fff;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -4px rgba(0, 0, 0, 0.1);
  transform-origin: top right;
}

.range-option {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  min-height: 38px;
  padding: 9px 10px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  text-align: left;
  white-space: nowrap;
  cursor: pointer;
  transition: background var(--transition), color var(--transition);
}

.range-option:hover,
.range-option.focused {
  background: #f1f5f9;
  color: var(--text-strong);
}

.range-option.selected {
  background: var(--primary-soft);
  color: var(--primary-dark);
  font-weight: 700;
}

.range-option.selected.focused,
.range-option.selected:hover {
  background: var(--primary-soft-2);
}

.range-check {
  color: var(--primary);
  font-size: 14px;
}

.range-menu-enter-active,
.range-menu-leave-active {
  transition: opacity 0.16s ease, transform 0.16s ease;
}

.range-menu-enter-from,
.range-menu-leave-to {
  opacity: 0;
  transform: translateY(-4px) scale(0.98);
}

@media (max-width: 480px) {
  .range-trigger {
    min-width: 142px;
    height: 38px;
    padding-left: 13px;
    font-size: 12.5px;
  }
}
</style>

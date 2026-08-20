import { defineStore } from 'pinia'

/**
 * Per-card color settings for the DraggableStatGrid cards.
 *
 * - Each page registers its grid's cards under a `scope` (the grid's storageKey).
 * - Colors are stored per scope + card id and persisted in localStorage, so
 *   every page remembers its own card colors across reloads.
 * - Consumed by the "Card Colors" dropdown (CardThemeSwitcher) and applied by
 *   DraggableStatGrid to each card's icon badge + accent border.
 */

const STORAGE_KEY = 'card-colors-v1'

/* Map the CSS-var defaults used as `color` on cards to concrete hex values,
   so the switcher can render and compare them outside the card scope. */
const VAR_HEX = {
  'var(--primary)': '#0284c7',
  'var(--success)': '#16a34a',
  'var(--warning)': '#f59e0b',
  'var(--danger)': '#dc2626',
  'var(--info)': '#0284c7',
  'var(--purple)': '#7c3aed',
  'var(--teal)': '#0d9488',
}

/** '#rrggbb' → 'rgba(r, g, b, alpha)' (falls back to neutral gray). */
export function hexToRgba(hex, alpha) {
  const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(String(hex || '').trim())
  if (!m) return `rgba(100, 116, 139, ${alpha})`
  return `rgba(${parseInt(m[1], 16)}, ${parseInt(m[2], 16)}, ${parseInt(m[3], 16)}, ${alpha})`
}

/** Resolve a card's default `color` (hex or CSS var) to a concrete hex. */
export function resolveColor(color) {
  if (!color) return '#64748b'
  return /^#/.test(color) ? color : VAR_HEX[color] || '#64748b'
}

export const useCardThemeStore = defineStore('cardTheme', {
  state: () => ({
    scopes: {}, // { [scopeKey]: [{ id, label, group, color }] }
    colors: {}, // { [scopeKey]: { [cardId]: hex } }
  }),

  actions: {
    /** Register (or replace) the cards shown by a page's grid. */
    register(scope, cards) {
      this.scopes[scope] = cards
    },

    /** Forget a page's cards when its grid unmounts. */
    unregister(scope) {
      delete this.scopes[scope]
    },

    colorOf(scope, cardId) {
      return this.colors[scope]?.[cardId] || null
    },

    /** Set a card's custom color (pass `null` to clear it) and persist. */
    setColor(scope, cardId, hex) {
      if (!this.colors[scope]) this.colors[scope] = {}
      if (hex) this.colors[scope][cardId] = String(hex).toLowerCase()
      else delete this.colors[scope][cardId]
      this.persist()
    },

    clearScope(scope) {
      delete this.colors[scope]
      this.persist()
    },

    persist() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.colors))
      } catch {
        /* storage unavailable — colors still apply for this session */
      }
    },

    /** Restore saved colors (idempotent; call once at app start). */
    load() {
      try {
        const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
        if (raw && typeof raw === 'object' && !Array.isArray(raw)) this.colors = raw
      } catch {
        /* corrupted storage — start fresh */
      }
    },
  },
})

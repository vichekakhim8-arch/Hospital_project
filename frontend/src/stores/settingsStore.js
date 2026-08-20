import { defineStore } from 'pinia'

const LOCALE_KEY = 'smart_hospital_locale'
const THEME_KEY = 'smart_hospital_theme'

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    return raw === null ? fallback : JSON.parse(raw)
  } catch {
    return fallback
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch { /* storage unavailable */ }
}

function systemPrefersDark() {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches
}

function applyThemeClass(dark) {
  if (typeof document === 'undefined') return
  document.documentElement.classList.toggle('dark', dark)
  const meta = document.querySelector('meta[name="color-scheme"]')
  if (meta) meta.setAttribute('content', dark ? 'dark' : 'light')
  document.documentElement.style.colorScheme = dark ? 'dark' : 'light'
}

export const useSettingsStore = defineStore('settings', {
  state: () => ({
    locale: 'en',
    dark: false,
    themePreference: 'system', // 'light' | 'dark' | 'system'
  }),

  getters: {
    isDark: (state) => state.dark,
    currentLocale: (state) => state.locale,
  },

  actions: {
    init() {
      // Locale
      try {
        const savedLocale = localStorage.getItem(LOCALE_KEY)
        this.locale = savedLocale && ['en', 'km'].includes(savedLocale)
          ? savedLocale
          : (navigator.language || 'en').toLowerCase().startsWith('km') ? 'km' : 'en'
      } catch { /* ignore */ }

      // Theme
      this.themePreference = readJson(THEME_KEY, 'system')
      this.applyThemePreference()

      // Listen for system theme changes when in "system" mode
      if (typeof window !== 'undefined' && window.matchMedia) {
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
          if (this.themePreference === 'system') {
            this.dark = e.matches
            applyThemeClass(this.dark)
          }
        })
      }
    },

    applyThemePreference() {
      if (this.themePreference === 'dark') this.dark = true
      else if (this.themePreference === 'light') this.dark = false
      else this.dark = systemPrefersDark()
      applyThemeClass(this.dark)
    },

    setThemePreference(pref) {
      this.themePreference = pref
      writeJson(THEME_KEY, pref)
      this.applyThemePreference()
    },

    toggleDark() {
      this.dark = !this.dark
      this.themePreference = this.dark ? 'dark' : 'light'
      writeJson(THEME_KEY, this.themePreference)
      applyThemeClass(this.dark)
    },

    setLocale(locale) {
      if (!['en', 'km'].includes(locale)) return
      this.locale = locale
      try {
        localStorage.setItem(LOCALE_KEY, locale)
      } catch { /* ignore */ }
      if (typeof document !== 'undefined') {
        document.documentElement.setAttribute('lang', locale === 'km' ? 'km' : 'en')
      }
    },
  },
})
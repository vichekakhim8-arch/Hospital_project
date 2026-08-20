import { createI18n } from 'vue-i18n'
import en from './messages/en'
import km from './messages/km'

export const SUPPORTED_LOCALES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'km', label: 'ភាសាខ្មែរ', flag: '🇰🇭' },
]

export function detectLocale() {
  try {
    const saved = localStorage.getItem('smart_hospital_locale')
    if (saved && ['en', 'km'].includes(saved)) return saved
  } catch { /* ignore */ }
  const nav = navigator.language || 'en'
  if (nav && nav.toLowerCase().startsWith('km')) return 'km'
  return 'en'
}

const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: detectLocale(),
  fallbackLocale: 'en',
  messages: { en, km },
})

export default i18n
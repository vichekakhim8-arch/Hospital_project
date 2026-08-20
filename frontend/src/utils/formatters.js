export const formatCurrency = (value, currency = 'USD') => {
  const amount = Number(value || 0)
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const formatNumber = (value) => {
  const amount = Number(value || 0)
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(amount)
}

export const formatDate = (value, locale = 'en-US') => {
  if (!value) return '-'

  return new Date(value).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  })
}

export const formatDateTime = (value, locale = 'en-US') => {
  if (!value) return '-'

  return new Date(value).toLocaleString(locale, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const getInitials = (name = '') => {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('') || 'NA'
}

export const formatPhone = (value = '') => {
  const digits = value.replace(/\D/g, '').slice(0, 10)

  if (digits.length <= 3) return digits
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`

  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`
}

/** Reduce a full name/username to a clean first name ("jane.doe_2" → "Jane"). */
export const cleanFirstName = (name) => {
  const first = String(name || '')
    .toLowerCase()
    .replace(/[._-]+/g, ' ')
    .replace(/\d+/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(/\s+/)
    .filter(Boolean)[0]
  return first ? first.charAt(0).toUpperCase() + first.slice(1) : 'there'
}

/** Time-of-day greeting, e.g. "Good afternoon, Vicheka". */
export const getGreeting = (name) => {
  const hour = new Date().getHours()
  const part = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  return `${part}, ${cleanFirstName(name)}`
}

/** Long-form date for the header subtitle, e.g. "Wednesday, August 19, 2026". */
export const getTodayLabel = () =>
  new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  })

export const toDateKey = (value) => {
  if (!value) return ''
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}/.test(value)) return value.slice(0, 10)

  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''

  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

/** Strips a value to a raw numeric count for stat cards. */
export const toNumber = (value) => {
  if (value === null || value === undefined || value === '') return 0
  if (typeof value === 'number') return Number.isFinite(value) ? value : 0
  const parsed = Number(String(value).replace(/[^0-9.-]/g, ''))
  return Number.isFinite(parsed) ? parsed : 0
}

export default {
  formatCurrency,
  formatNumber,
  formatDate,
  formatDateTime,
  getInitials,
  formatPhone,
  toDateKey,
  toNumber,
  cleanFirstName,
  getGreeting,
  getTodayLabel,
}
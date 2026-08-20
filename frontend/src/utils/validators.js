export const required = (value) => {
  if (value === null || value === undefined || String(value).trim() === '') {
    return 'This field is required.'
  }

  return ''
}

export const isEmail = (value = '') => {
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value).trim())
  return valid ? '' : 'Please enter a valid email address.'
}

export const minLength = (value, length = 6) => {
  if (String(value || '').trim().length < length) {
    return `Minimum ${length} characters required.`
  }

  return ''
}

export const isPhone = (value = '') => {
  const normalized = value.replace(/\D/g, '')
  return normalized.length >= 10 ? '' : 'Please enter a valid phone number.'
}

export const passwordStrength = (value = '') => {
  let score = 0

  if (String(value || '').length >= 8) score++
  if (/[A-Z]/.test(String(value || ''))) score++
  if (/[0-9]/.test(String(value || ''))) score++
  if (/[^A-Za-z0-9]/.test(String(value || ''))) score++

  return score
}

/**
 * Maps Laravel 422 validation errors ({ field: [message, ...] }) onto a
 * flat { field: message } object for form-level display.
 */
export const mapServerErrors = (serverErrors, fallback = {}) => {
  const mapped = {}

  if (serverErrors && typeof serverErrors === 'object') {
    for (const [field, messages] of Object.entries(serverErrors)) {
      mapped[field] = Array.isArray(messages) ? messages[0] : String(messages)
    }
  }

  return { ...fallback, ...mapped }
}

export const validateLogin = ({ email, password }) => {
  const errors = {
    email: required(email) || isEmail(email),
    password: required(password) || minLength(password, 6),
  }

  return {
    valid: !errors.email && !errors.password,
    errors,
  }
}

export const validateRegister = ({ name, email, phone = '', password, confirm, terms }) => {
  const nameValue = String(name || '').trim()

  const errors = {
    name: required(name) || (nameValue.length < 3 ? 'Full name must be at least 3 characters.' : ''),
    email: required(email) || isEmail(email),
    phone: phone ? isPhone(phone) : '',
    password:
      required(password) ||
      (String(password || '').length < 8 ? 'Password must be at least 8 characters.' : '') ||
      (!/[A-Z]/.test(String(password || '')) ? 'Include at least one uppercase letter.' : '') ||
      (!/[0-9]/.test(String(password || '')) ? 'Include at least one number.' : ''),
    confirm: required(confirm) || (confirm !== password ? 'Passwords do not match.' : ''),
    terms: terms ? '' : 'You must accept the Terms of Service to continue.',
  }

  return {
    valid: !Object.values(errors).some(Boolean),
    errors,
  }
}

export default {
  required,
  isEmail,
  minLength,
  isPhone,
  passwordStrength,
  mapServerErrors,
  validateLogin,
  validateRegister,
}
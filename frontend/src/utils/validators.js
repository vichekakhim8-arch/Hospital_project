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

export default {
  required,
  isEmail,
  minLength,
  isPhone,
  validateLogin,
}

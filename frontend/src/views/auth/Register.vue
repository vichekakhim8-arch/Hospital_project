<template>
  <div class="auth-card">
    <!-- Brand -->
    <div class="brand">
      <div class="brand-logo">
        <img :src="logo" alt="Smart Hospital Logo" />
      </div>
      <h1 class="brand-name">Smart <span>Hospital</span></h1>
      <p class="brand-tagline">Create your patient account</p>
    </div>

    <!-- Booking notice -->
    <div v-if="isBookingFlow" class="auth-notice">
      <i class="bi bi-calendar2-check" aria-hidden="true"></i>
      <span>Create a free account to book your appointment in under a minute.</span>
    </div>

    <!-- Intro -->
    <div class="auth-intro">
      <span class="intro-badge"><i class="bi bi-person-plus" aria-hidden="true"></i> New account</span>
      <p>Book appointments, view results and manage your care — all in one secure place.</p>
    </div>

    <!-- Form -->
    <form @submit.prevent="handleRegister" novalidate>
      <!-- Full name -->
      <div class="form-floating-custom">
        <input
          type="text"
          class="form-control"
          :class="{ 'is-invalid': touched.name && errors.name }"
          id="name"
          v-model="form.name"
          placeholder="Full name"
          autocomplete="name"
          @blur="onBlur('name')"
          @input="onInput('name')"
        />
        <label for="name">Full name</label>
        <i class="bi bi-person input-icon" aria-hidden="true"></i>
        <div v-if="touched.name && errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
      </div>

      <!-- Email -->
      <div class="form-floating-custom">
        <input
          type="email"
          class="form-control"
          :class="{ 'is-invalid': touched.email && errors.email }"
          id="email"
          v-model="form.email"
          placeholder="Email address"
          autocomplete="email"
          @blur="onBlur('email')"
          @input="onInput('email')"
        />
        <label for="email">Email address</label>
        <i class="bi bi-envelope input-icon" aria-hidden="true"></i>
        <div v-if="touched.email && errors.email" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}</div>
      </div>

      <!-- Phone -->
      <div class="form-floating-custom">
        <input
          type="tel"
          class="form-control"
          :class="{ 'is-invalid': touched.phone && errors.phone }"
          id="phone"
          v-model="form.phone"
          placeholder="Phone number"
          autocomplete="tel"
          @blur="onBlur('phone')"
          @input="onInput('phone')"
        />
        <label for="phone">Phone number <span class="optional">(optional)</span></label>
        <i class="bi bi-telephone input-icon" aria-hidden="true"></i>
        <div v-if="touched.phone && errors.phone" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.phone }}</div>
      </div>

      <!-- Password -->
      <div class="form-floating-custom">
        <input
          :type="showPassword ? 'text' : 'password'"
          class="form-control"
          :class="{ 'is-invalid': touched.password && errors.password }"
          id="password"
          v-model="form.password"
          placeholder="Password"
          autocomplete="new-password"
          @blur="onBlur('password')"
          @input="onInput('password')"
        />
        <label for="password">Password</label>
        <button
          type="button"
          class="toggle-password"
          @click="showPassword = !showPassword"
          :aria-label="showPassword ? 'Hide password' : 'Show password'"
        >
          <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'" aria-hidden="true"></i>
        </button>
        <div v-if="touched.password && errors.password" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.password }}</div>

        <!-- Strength meter -->
        <div v-if="form.password" class="password-meta">
          <div class="strength-bar" :class="`strength-bar--${strengthMeta.class}`" aria-hidden="true">
            <span></span>
          </div>
          <span class="strength-label" :class="`strength-label--${strengthMeta.class}`">{{ strengthMeta.label }}</span>
        </div>

        <!-- Requirement checklist -->
        <ul class="password-rules">
          <li v-for="rule in rules" :key="rule.label" :class="{ 'is-ok': rule.ok }">
            <i :class="rule.ok ? 'bi bi-check-circle-fill' : 'bi bi-circle'" aria-hidden="true"></i>
            {{ rule.label }}
          </li>
        </ul>
      </div>

      <!-- Confirm password -->
      <div class="form-floating-custom">
        <input
          :type="showConfirm ? 'text' : 'password'"
          class="form-control"
          :class="{ 'is-invalid': touched.confirm && errors.confirm }"
          id="confirm"
          v-model="form.confirm"
          placeholder="Confirm password"
          autocomplete="new-password"
          @blur="onBlur('confirm')"
          @input="onInput('confirm')"
        />
        <label for="confirm">Confirm password</label>
        <button
          type="button"
          class="toggle-password"
          @click="showConfirm = !showConfirm"
          :aria-label="showConfirm ? 'Hide password' : 'Show password'"
        >
          <i :class="showConfirm ? 'bi bi-eye-slash' : 'bi bi-eye'" aria-hidden="true"></i>
        </button>
        <div v-if="touched.confirm && errors.confirm" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.confirm }}</div>
      </div>

      <!-- Terms -->
      <div class="terms">
        <label class="terms-label">
          <input class="terms-input" type="checkbox" v-model="form.terms" @blur="onBlur('terms')" @change="onInput('terms')" />
          <span class="terms-check" aria-hidden="true"></span>
          <span class="terms-text">
            I agree to the <RouterLink to="/terms" @click.stop>Terms of Service</RouterLink> and <RouterLink to="/privacy" @click.stop>Privacy Policy</RouterLink>
          </span>
        </label>
        <div v-if="touched.terms && errors.terms" class="invalid-feedback terms-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.terms }}</div>
      </div>

      <!-- Submit -->
      <button type="submit" class="btn btn-primary btn-auth" :disabled="loading">
        <span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
        <template v-else><i class="bi bi-person-plus" aria-hidden="true"></i> Create account</template>
      </button>
    </form>

    <!-- Sign in -->
    <div class="secondary-link">
      Already have an account?
      <RouterLink :to="{ path: '/login', query: redirectQuery }">Sign in</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore, getDashboardRouteForRole } from '../../stores/authStore'
import { passwordStrength } from '../../utils/validators'
import logo from '../../assets/logo.png'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const toast = useToast()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const form = reactive({ name: '', email: '', phone: '', password: '', confirm: '', terms: false })
const errors = reactive({ name: '', email: '', phone: '', password: '', confirm: '', terms: '' })
const touched = reactive({ name: false, email: false, phone: false, password: false, confirm: false, terms: false })

const loading = ref(false)
const showPassword = ref(false)
const showConfirm = ref(false)

const redirectTarget = computed(() => {
  const r = route.query.redirect
  return typeof r === 'string' && r.startsWith('/') && !r.startsWith('//') ? r : ''
})

const redirectQuery = computed(() => (redirectTarget.value ? { redirect: redirectTarget.value } : {}))

const isBookingFlow = computed(
  () => redirectTarget.value.includes('book-appointment') || redirectTarget.value.includes('appointments')
)

const rules = computed(() => [
  { label: 'At least 8 characters', ok: form.password.length >= 8 },
  { label: 'One uppercase letter', ok: /[A-Z]/.test(form.password) },
  { label: 'One number', ok: /[0-9]/.test(form.password) },
])

const strengthMeta = computed(() => {
  const levels = [
    { label: 'Too weak', class: 'weak' },
    { label: 'Weak', class: 'weak' },
    { label: 'Fair', class: 'fair' },
    { label: 'Good', class: 'good' },
    { label: 'Strong', class: 'strong' },
  ]
  return levels[passwordStrength(form.password)]
})

function validateField(f) {
  if (f === 'name') {
    if (!form.name.trim()) errors.name = 'Full name is required'
    else if (form.name.trim().length < 3) errors.name = 'Full name must be at least 3 characters'
    else errors.name = ''
  }
  if (f === 'email') {
    if (!form.email.trim()) errors.email = 'Email address is required'
    else if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Enter a valid email address'
    else errors.email = ''
  }
  if (f === 'phone') {
    errors.phone = form.phone.trim() && form.phone.replace(/\D/g, '').length < 10 ? 'Enter a valid phone number' : ''
  }
  if (f === 'password') {
    if (!form.password) errors.password = 'Password is required'
    else if (form.password.length < 8) errors.password = 'Password must be at least 8 characters'
    else if (!/[A-Z]/.test(form.password)) errors.password = 'Include at least one uppercase letter'
    else if (!/[0-9]/.test(form.password)) errors.password = 'Include at least one number'
    else errors.password = ''
    if (touched.confirm) validateField('confirm')
  }
  if (f === 'confirm') {
    if (!form.confirm) errors.confirm = 'Please confirm your password'
    else if (form.confirm !== form.password) errors.confirm = 'Passwords do not match'
    else errors.confirm = ''
  }
  if (f === 'terms') errors.terms = form.terms ? '' : 'You must accept the Terms of Service to continue'
}

function onBlur(f) {
  touched[f] = true
  validateField(f)
}

function onInput(f) {
  if (touched[f]) validateField(f)
}

function validateAll() {
  Object.keys(form).forEach((f) => {
    touched[f] = true
    validateField(f)
  })
  return !Object.values(errors).some(Boolean)
}

async function handleRegister() {
  if (loading.value || !validateAll()) return

  loading.value = true
  try {
    const result = await authStore.register({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
    })

    toast.success('Account created successfully! Welcome aboard.')
    const redirectPath =
      (result?.token && redirectTarget.value) ||
      (result?.token ? getDashboardRouteForRole(result.user?.role) : '/login')
    setTimeout(() => router.push(redirectPath), 450)
  } catch (error) {
    const message = error?.status === 422 && error?.errors?.email
      ? error.errors.email[0]
      : error.message || 'Something went wrong. Please try again.'
    toast.error(message)
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-card {
  background: var(--surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-lg);
  padding: 2.25rem 2rem 1.75rem;
  border: 1px solid var(--border);
}

/* ── Brand ── */
.brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.3rem;
  margin-bottom: 1.2rem;
}

.brand-logo {
  width: 64px;
  height: 64px;
  background: #ffffff;
  border: 1px solid var(--border);
  border-radius: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 8px 20px rgba(2, 132, 199, 0.16);
  overflow: hidden;
  margin-bottom: 0.35rem;
}

.brand-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 8px;
}

.brand-name {
  font-weight: 700;
  font-size: 22px;
  letter-spacing: -0.02em;
  color: var(--text-strong);
  line-height: 1.15;
}

.brand-name span {
  color: var(--primary);
}

.brand-tagline {
  font-size: 13px;
  font-weight: 400;
  color: var(--text-muted);
  margin: 0;
}

/* ── Booking notice ── */
.auth-notice {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  background: var(--primary-soft);
  border: 1px solid rgba(2, 132, 199, 0.22);
  border-radius: 10px;
  padding: 0.7rem 0.85rem;
  margin-bottom: 1rem;
  font-size: 13px;
  font-weight: 500;
  color: var(--primary-dark);
  line-height: 1.45;
}

.auth-notice i {
  font-size: 1rem;
  flex-shrink: 0;
}

/* ── Intro ── */
.auth-intro {
  margin-bottom: 1.25rem;
  text-align: center;
}

.intro-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  background: var(--primary-soft);
  color: var(--primary-dark);
  border-radius: 50px;
  padding: 4px 12px;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.auth-intro p {
  margin: 0.6rem 0 0;
  color: var(--text-secondary);
  font-size: 13.5px;
  line-height: 1.5;
}

/* ── Floating label form ── */
.form-floating-custom {
  position: relative;
  margin-bottom: 1rem;
}

.form-floating-custom .form-control {
  height: 46px;
  width: 100%;
  padding: 1.15rem 2.6rem 0.3rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 14px;
  background: var(--gray-50);
  color: var(--text-strong);
  transition: all var(--transition);
}

.form-floating-custom .form-control:focus {
  border-color: var(--primary);
  background: var(--surface);
  box-shadow: 0 0 0 3px var(--primary-soft);
}

.form-floating-custom .form-control::placeholder {
  color: transparent;
}

.form-floating-custom .form-control.is-invalid {
  border-color: var(--danger);
}

.form-floating-custom .form-control.is-invalid:focus {
  box-shadow: 0 0 0 3px var(--danger-soft);
}

.form-floating-custom label {
  position: absolute;
  left: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 14px;
  color: var(--gray-400);
  pointer-events: none;
  transition: all var(--transition);
}

.form-floating-custom .form-control:focus ~ label,
.form-floating-custom .form-control:not(:placeholder-shown) ~ label {
  top: 0.45rem;
  transform: translateY(0) scale(0.8);
  color: var(--primary);
  font-weight: 500;
}

.form-floating-custom .optional {
  font-weight: 400;
  opacity: 0.75;
}

.form-floating-custom .input-icon {
  position: absolute;
  right: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--gray-400);
  font-size: 1rem;
  pointer-events: none;
}

.form-floating-custom .toggle-password {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  color: var(--gray-400);
  font-size: 1rem;
  padding: 0.3rem;
  cursor: pointer;
  z-index: 2;
  border-radius: 6px;
  transition: color var(--transition);
}

.form-floating-custom .toggle-password:hover {
  color: var(--gray-600);
}

/* ── Password strength ── */
.password-meta {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-top: 0.55rem;
}

.strength-bar {
  flex: 1;
  height: 5px;
  background: var(--gray-100);
  border-radius: 50px;
  overflow: hidden;
}

.strength-bar span {
  display: block;
  height: 100%;
  border-radius: 50px;
  transition: width 0.3s ease, background 0.3s ease;
}

.strength-bar--weak span { width: 25%; background: var(--danger); }
.strength-bar--fair span { width: 50%; background: var(--warning); }
.strength-bar--good span { width: 75%; background: #38bdf8; }
.strength-bar--strong span { width: 100%; background: var(--success); }

.strength-label {
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  min-width: 52px;
  text-align: right;
  text-transform: uppercase;
}

.strength-label--weak { color: var(--danger); }
.strength-label--fair { color: var(--warning-dark); }
.strength-label--good { color: #0284c7; }
.strength-label--strong { color: var(--success-dark); }

/* ── Password rules ── */
.password-rules {
  list-style: none;
  margin: 0.5rem 0 0;
  padding: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.3rem 0.75rem;
}

.password-rules li {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--gray-400);
  transition: color var(--transition);
}

.password-rules li i {
  font-size: 0.8rem;
  color: var(--gray-300);
  transition: color var(--transition);
}

.password-rules li.is-ok {
  color: var(--success-dark);
}

.password-rules li.is-ok i {
  color: var(--success);
}

/* ── Terms ── */
.terms {
  margin: 0.1rem 0 1.1rem;
}

.terms-label {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  cursor: pointer;
  user-select: none;
}

.terms-input {
  position: absolute;
  opacity: 0;
  width: 0;
  height: 0;
}

.terms-check {
  width: 18px;
  height: 18px;
  border-radius: 5px;
  border: 1.5px solid var(--gray-300);
  background: #fff;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  margin-top: 1px;
  transition: all var(--transition);
}

.terms-input:checked + .terms-check {
  background-color: var(--primary);
  border-color: var(--primary);
}

.terms-input:checked + .terms-check::after {
  content: '';
  width: 5px;
  height: 9px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  margin-top: -2px;
}

.terms-input:focus-visible + .terms-check {
  box-shadow: 0 0 0 3px var(--primary-soft);
  border-color: var(--primary);
}

.terms-text {
  font-size: 12.5px;
  line-height: 1.55;
  color: var(--text-secondary);
}

.terms-text a {
  color: var(--primary);
  font-weight: 600;
  text-decoration: none;
  transition: color var(--transition);
}

.terms-text a:hover {
  color: var(--primary-dark);
  text-decoration: underline;
}

.terms-feedback {
  margin: 0.35rem 0 0 1.6rem;
}

/* ── Submit ── */
.btn-auth {
  width: 100%;
  height: 44px;
  font-size: 14.5px;
  border-radius: 10px;
  margin-top: 0.4rem;
}

/* ── Secondary link ── */
.secondary-link {
  text-align: center;
  margin-top: 1.2rem;
  font-size: 14px;
  color: var(--text-secondary);
}

.secondary-link a {
  color: var(--primary);
  font-weight: 600;
  text-decoration: none;
}

.secondary-link a:hover {
  text-decoration: underline;
}

/* ── Responsive ── */
@media (max-width: 480px) {
  .auth-card {
    padding: 1.75rem 1.25rem 1.5rem;
    border-radius: var(--radius);
  }

  .brand-logo {
    width: 56px;
    height: 56px;
    border-radius: 14px;
  }

  .brand-name {
    font-size: 20px;
  }

  .password-rules {
    grid-template-columns: 1fr;
  }
}
</style>
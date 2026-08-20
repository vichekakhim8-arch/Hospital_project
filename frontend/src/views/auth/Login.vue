<template>
  <div class="auth-card">
    <!-- Brand -->
    <div class="brand">
      <div class="brand-logo">
        <img :src="logo" alt="Smart Hospital Logo" />
      </div>
      <h1 class="brand-name">Smart <span>Hospital</span></h1>
      <p class="brand-tagline">{{ t('auth.tagline') }}</p>
    </div>

    <!-- Login required notice -->
    <div v-if="redirectTarget" class="auth-notice" role="status">
      <i class="bi bi-shield-lock" aria-hidden="true"></i>
      <div class="auth-notice__body">
        <strong>{{ noticeTitle }}</strong>
        <span>{{ noticeMessage }}</span>
      </div>
    </div>

    <!-- Form -->
    <form @submit.prevent="handleLogin" novalidate>
      <!-- Email -->
      <div class="form-floating-custom">
        <input
          type="email"
          class="form-control"
          :class="{ 'is-invalid': touched.email && errors.email }"
          id="email"
          v-model="form.email"
          :placeholder="t('auth.emailPlaceholder')"
          autocomplete="email"
          @blur="onBlur('email')"
          @input="onInput('email')"
        />
        <label for="email">{{ t('app.email') }}</label>
        <i class="bi bi-envelope input-icon" aria-hidden="true"></i>
        <div v-if="touched.email && errors.email" class="invalid-feedback">
          <i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}
        </div>
      </div>

      <!-- Password -->
      <div class="form-floating-custom">
        <input
          :type="showPassword ? 'text' : 'password'"
          class="form-control"
          :class="{ 'is-invalid': touched.password && errors.password }"
          id="password"
          v-model="form.password"
          :placeholder="t('auth.passwordPlaceholder')"
          autocomplete="current-password"
          @blur="onBlur('password')"
          @input="onInput('password')"
        />
        <label for="password">{{ t('app.password') }}</label>
        <button
          type="button"
          class="toggle-password"
          @click="showPassword = !showPassword"
          :aria-label="showPassword ? t('auth.hidePassword') : t('auth.showPassword')"
        >
          <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'" aria-hidden="true"></i>
        </button>
        <div v-if="touched.password && errors.password" class="invalid-feedback">
          <i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.password }}
        </div>
      </div>

      <!-- Options -->
      <div class="form-options">
        <label class="remember">
          <input class="remember-input" type="checkbox" id="remember" v-model="form.remember" />
          <span class="remember-label">{{ t('app.rememberMe') }}</span>
        </label>
        <RouterLink to="/forgot-password" class="forgot-link">{{ t('app.forgotPassword') }}</RouterLink>
      </div>

      <!-- Submit -->
      <button type="submit" class="btn btn-primary btn-auth" :disabled="loading">
        <span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
        <template v-else><i class="bi bi-box-arrow-in-right" aria-hidden="true"></i> {{ t('app.signIn') }}</template>
      </button>
    </form>

    <!-- Register -->
    <div class="secondary-link">
      {{ t('auth.noAccount') }}
      <RouterLink :to="{ path: '/register', query: redirectQuery }">{{ t('app.register') }}</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, reactive } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'
import { useAuthStore, getDashboardRouteForRole } from '../../stores/authStore'
import logo from '../../assets/logo.png'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const toast = useToast()
const { t } = useI18n()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const form = reactive({ email: '', password: '', remember: false })
const errors = reactive({ email: '', password: '' })
const touched = reactive({ email: false, password: false })

const loading = ref(false)
const showPassword = ref(false)

const redirectTarget = computed(() => {
  const r = route.query.redirect
  return typeof r === 'string' && r.startsWith('/') && !r.startsWith('//') ? r : ''
})

const redirectQuery = computed(() => (redirectTarget.value ? { redirect: redirectTarget.value } : {}))

const isBookingFlow = computed(
  () => redirectTarget.value.includes('book-appointment') || redirectTarget.value.includes('appointments')
)

const noticeTitle = computed(() => (isBookingFlow.value ? t('auth.loginRequiredToBook') : t('auth.loginRequired')))

const noticeMessage = computed(() =>
  isBookingFlow.value ? t('auth.loginRequiredToBookMsg') : t('auth.loginRequiredMsg')
)

function validateField(field) {
  if (field === 'email') {
    if (!form.email.trim()) errors.email = t('auth.emailRequired')
    else if (!EMAIL_RE.test(form.email.trim())) errors.email = t('auth.emailInvalid')
    else errors.email = ''
  }
  if (field === 'password') {
    if (!form.password) errors.password = t('auth.passwordRequired')
    else if (form.password.length < 6) errors.password = t('auth.passwordMinLength')
    else errors.password = ''
  }
}

function onBlur(field) {
  touched[field] = true
  validateField(field)
}

function onInput(field) {
  if (touched[field]) validateField(field)
}

function validateAll() {
  touched.email = true
  touched.password = true
  validateField('email')
  validateField('password')
  return !errors.email && !errors.password
}

async function handleLogin() {
  if (loading.value) return
  if (!validateAll()) return

  loading.value = true
  try {
    const result = await authStore.login({
      email: form.email.trim(),
      password: form.password,
    })

    const redirectPath = typeof route.query.redirect === 'string' && route.query.redirect.startsWith('/')
      ? route.query.redirect
      : getDashboardRouteForRole(result.user?.role)
    toast.success(t('auth.loginSuccess'))
    setTimeout(() => router.push(redirectPath), 450)
  } catch (error) {
    const message = error?.status === 422 && error?.errors?.email
      ? error.errors.email[0]
      : error.message || t('auth.invalidCredentials')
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
  margin-bottom: 1.5rem;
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
}

/* ── Login required notice ── */
.auth-notice {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  background: var(--warning-soft);
  border: 1px solid rgba(245, 158, 11, 0.28);
  border-radius: 10px;
  padding: 0.75rem 0.85rem;
  margin-bottom: 1.1rem;
  line-height: 1.45;
}

.auth-notice i {
  font-size: 1.05rem;
  color: var(--warning);
  flex-shrink: 0;
  margin-top: 1px;
}

.auth-notice__body {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  font-size: 13px;
  color: var(--text-secondary);
}

.auth-notice__body strong {
  font-size: 13px;
  font-weight: 700;
  color: var(--warning-dark);
}

/* ── Floating label form ── */
.form-floating-custom {
  position: relative;
  margin-bottom: 1.1rem;
}

.form-floating-custom .form-control {
  height: 46px;
  width: 100%;
  padding: 1.15rem 2.6rem 0.3rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  font-size: 14px;
  font-weight: 400;
  background: var(--gray-50);
  color: var(--text-strong);
  transition: border var(--transition), box-shadow var(--transition), background var(--transition);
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
  font-weight: 400;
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

.form-floating-custom .input-icon {
  position: absolute;
  right: 0.9rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--gray-400);
  font-size: 1rem;
  pointer-events: none;
  transition: color var(--transition);
}

.form-floating-custom .form-control:focus ~ .input-icon {
  color: var(--primary);
}

.form-floating-custom .toggle-password {
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--gray-400);
  font-size: 1rem;
  padding: 0.3rem;
  cursor: pointer;
  transition: color var(--transition);
  z-index: 2;
  border-radius: 6px;
}

.form-floating-custom .toggle-password:hover {
  color: var(--gray-600);
}

.form-floating-custom .toggle-password:focus-visible {
  outline: 2px solid var(--primary);
  outline-offset: 2px;
}

/* ── Options ── */
.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: 0.4rem 0 1.1rem;
}

.remember {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
}

.remember-input {
  width: 16px;
  height: 16px;
  border-radius: 5px;
  border: 1.5px solid var(--gray-300);
  background: #fff;
  cursor: pointer;
  transition: all var(--transition);
  flex-shrink: 0;
  margin: 0;
  appearance: none;
  position: relative;
}

.remember-input:checked {
  background-color: var(--primary);
  border-color: var(--primary);
}

.remember-input:checked::after {
  content: '';
  position: absolute;
  left: 4px;
  top: 1px;
  width: 5px;
  height: 9px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.remember-input:focus-visible {
  box-shadow: 0 0 0 3px var(--primary-soft);
  border-color: var(--primary);
}

.dark .remember-input {
  background: var(--gray-50);
}

.remember-label {
  font-size: 14px;
  font-weight: 400;
  color: var(--text-secondary);
  cursor: pointer;
}

.forgot-link {
  font-size: 14px;
  font-weight: 500;
  color: var(--primary);
  text-decoration: none;
  transition: color var(--transition);
}

.forgot-link:hover {
  color: var(--primary-dark);
  text-decoration: underline;
}

/* ── Primary button ── */
.btn-auth {
  width: 100%;
  height: 44px;
  font-size: 14.5px;
  border-radius: 10px;
}

/* ── Secondary link ── */
.secondary-link {
  text-align: center;
  margin-top: 1.25rem;
  font-size: 14px;
  color: var(--text-secondary);
}

.secondary-link a {
  color: var(--primary);
  font-weight: 600;
  text-decoration: none;
  transition: color var(--transition);
}

.secondary-link a:hover {
  color: var(--primary-dark);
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
}
</style>
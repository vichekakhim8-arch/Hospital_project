<template>
  <div class="auth-card">
    <transition name="toast">
      <div
        v-if="toast.show"
        class="toast-custom"
        :class="toast.type === 'success' ? 'toast-success' : 'toast-error'"
        role="alert"
      >
        <i :class="toast.type === 'success' ? 'bi bi-check-circle-fill' : 'bi bi-exclamation-triangle-fill'"></i>
        <span>{{ toast.message }}</span>
      </div>
    </transition>

    <!-- Brand -->
    <div class="brand">
      <div class="brand-logo">
        <img :src="logo" alt="Smart Hospital Logo" />
      </div>
      <h1 class="brand-name">Smart <span>Hospital</span></h1>
      <p class="brand-tagline">Healthcare Management System</p>
    </div>

    <!-- Welcome
    <h2 class="welcome-heading">Welcome Back</h2>
    <p class="welcome-sub">Sign in to your account to continue</p> -->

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
          placeholder="Enter your email"
          autocomplete="email"
          @blur="onBlur('email')"
          @input="onInput('email')"
        />
        <label for="email">Email</label>
        <i class="bi bi-envelope input-icon"></i>
        <div v-if="touched.email && errors.email" class="invalid-feedback-custom">
          <i class="bi bi-exclamation-circle"></i> {{ errors.email }}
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
          placeholder="Enter your password"
          autocomplete="current-password"
          @blur="onBlur('password')"
          @input="onInput('password')"
        />
        <label for="password">Password</label>
        <button
          type="button"
          class="toggle-password"
          @click="showPassword = !showPassword"
          tabindex="-1"
          :aria-label="showPassword ? 'Hide password' : 'Show password'"
        >
          <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
        </button>
        <div v-if="touched.password && errors.password" class="invalid-feedback-custom">
          <i class="bi bi-exclamation-circle"></i> {{ errors.password }}
        </div>
      </div>

      <!-- Options -->
      <div class="form-options">
        <label class="remember">
          <input class="remember-input" type="checkbox" id="remember" v-model="form.remember" />
          <span class="remember-label" for="remember">Remember me</span>
        </label>
        <RouterLink to="/forgot-password" class="forgot-link">Forgot Password?</RouterLink>
      </div>

      <!-- Submit -->
      <button type="submit" class="btn-auth" :disabled="loading">
        <span v-if="loading" class="spinner"></span>
        <template v-else><i class="bi bi-box-arrow-in-right"></i> Sign In</template>
      </button>
    </form>

    <!-- Register -->
    <div class="secondary-link">
      Don't have an account? <a href="#" @click.prevent="onRegister">Register</a>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import logo from '../../assets/logo.png'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const form = reactive({
  email: '',
  password: '',
  remember: false,
})

const errors = reactive({ email: '', password: '' })
const touched = reactive({ email: false, password: false })

const toast = reactive({ show: false, type: 'success', message: '' })
let toastTimer = null

const loading = ref(false)
const showPassword = ref(false)

function showToast(message, type = 'success') {
  clearTimeout(toastTimer)
  toast.message = message
  toast.type = type
  toast.show = true
  toastTimer = setTimeout(() => (toast.show = false), 4000)
}

function validateField(field) {
  if (field === 'email') {
    if (!form.email) errors.email = 'Email is required'
    else if (!EMAIL_RE.test(form.email)) errors.email = 'Please enter a valid email address'
    else errors.email = ''
  }
  if (field === 'password') {
    if (!form.password) errors.password = 'Password is required'
    else if (form.password.length < 6) errors.password = 'Password must be at least 6 characters'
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

async function mockLogin() {
  await new Promise((resolve) => setTimeout(resolve, 1200))
}

async function handleLogin() {
  if (loading.value) return
  if (!validateAll()) return

  loading.value = true
  try {
    await mockLogin()
    showToast('Login successful! Redirecting…', 'success')
  } catch (e) {
    showToast('Invalid email or password. Please try again.', 'error')
  } finally {
    loading.value = false
  }
}

function onRegister() {
  showToast('Registration page coming soon!', 'success')
}
</script>

<style scoped>
.auth-card {
  background: #ffffff;
  border-radius: var(--radius);
  box-shadow: var(--shadow-card);
  padding: 2.5rem 2rem 2rem;
  border: 1px solid rgba(255, 255, 255, 0.6);
}

/* ── Brand ── */
.brand {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 0.35rem;
  margin-bottom: 1.5rem;
}

.brand-logo {
  width: 76px;
  height: 76px;
  background: #ffffff;
  border: 1px solid var(--gray-200);
  border-radius: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 26px rgba(37, 99, 235, 0.18);
  overflow: hidden;
  margin-bottom: 0.35rem;
}

.brand-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 10px;
}

.brand-name {
  font-weight: 700;
  font-size: 1.5rem;
  letter-spacing: -0.02em;
  color: var(--navy);
  line-height: 1.1;
}

.brand-name span {
  color: var(--primary);
}

.brand-tagline {
  font-size: 0.8rem;
  font-weight: 400;
  color: var(--gray-500);
}

/* ── Welcome ── */
.welcome-heading {
  font-weight: 700;
  font-size: 1.5rem;
  letter-spacing: -0.02em;
  color: var(--navy);
  text-align: center;
  margin-bottom: 0.25rem;
}

.welcome-sub {
  color: var(--gray-500);
  font-size: 0.95rem;
  text-align: center;
  margin-bottom: 1.75rem;
}

/* ── Floating label form ── */
.form-floating-custom {
  position: relative;
  margin-bottom: 1.25rem;
}

.form-floating-custom .form-control {
  height: 56px;
  width: 100%;
  padding: 1.5rem 2.75rem 0.5rem 1rem;
  border: 1.5px solid var(--gray-200);
  border-radius: 12px;
  font-size: 0.95rem;
  font-weight: 450;
  background: var(--gray-50);
  color: var(--gray-800);
  transition: border var(--transition), box-shadow var(--transition), background var(--transition);
  box-shadow: var(--shadow-input);
}

.form-floating-custom .form-control:focus {
  border-color: var(--primary);
  background: #ffffff;
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12), var(--shadow-input);
  outline: none;
}

.form-floating-custom .form-control::placeholder {
  color: transparent;
}

.form-floating-custom .form-control.is-invalid {
  border-color: #dc3545;
  box-shadow: 0 0 0 4px rgba(220, 53, 69, 0.10);
}

.form-floating-custom label {
  position: absolute;
  left: 1rem;
  top: 50%;
  transform: translateY(-50%);
  font-size: 0.95rem;
  font-weight: 450;
  color: var(--gray-400);
  pointer-events: none;
  transition: all var(--transition);
  transform-origin: left center;
}

.form-floating-custom .form-control:focus ~ label,
.form-floating-custom .form-control:not(:placeholder-shown) ~ label {
  top: 0.6rem;
  transform: translateY(0) scale(0.78);
  color: var(--primary);
  font-weight: 500;
}

.form-floating-custom .input-icon {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--gray-400);
  font-size: 1.1rem;
  pointer-events: none;
  transition: color var(--transition);
}

.form-floating-custom .form-control:focus ~ .input-icon {
  color: var(--primary);
}

.form-floating-custom .toggle-password {
  position: absolute;
  right: 1rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  color: var(--gray-400);
  font-size: 1.1rem;
  padding: 0.25rem;
  cursor: pointer;
  transition: color var(--transition);
  z-index: 2;
}

.form-floating-custom .toggle-password:hover {
  color: var(--gray-600);
}

.form-floating-custom .toggle-password:focus {
  outline: none;
}

.invalid-feedback-custom {
  font-size: 0.8rem;
  color: #dc3545;
  margin-top: 0.35rem;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.invalid-feedback-custom i {
  font-size: 0.9rem;
}

/* ── Options ── */
.form-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem 1rem;
  margin: 0.5rem 0 1.5rem;
}

.remember {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  user-select: none;
}

.remember-input {
  width: 18px;
  height: 18px;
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
  left: 5px;
  top: 1px;
  width: 5px;
  height: 10px;
  border: solid #fff;
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
}

.remember-input:focus {
  box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.20);
  border-color: var(--primary);
}

.remember-label {
  font-size: 0.9rem;
  font-weight: 450;
  color: var(--gray-600);
  cursor: pointer;
}

.forgot-link {
  font-size: 0.9rem;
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
  height: 54px;
  border: none;
  border-radius: 12px;
  background: var(--primary);
  color: #fff;
  font-weight: 600;
  font-size: 1rem;
  letter-spacing: 0.2px;
  transition: all var(--transition);
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  box-shadow: 0 6px 20px rgba(37, 99, 235, 0.30);
  position: relative;
  overflow: hidden;
}

.btn-auth:hover:not(:disabled) {
  background: var(--primary-dark);
  transform: translateY(-2px);
  box-shadow: 0 10px 28px rgba(37, 99, 235, 0.35);
}

.btn-auth:active:not(:disabled) {
  transform: translateY(0);
}

.btn-auth:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15);
}

.btn-auth .spinner {
  width: 22px;
  height: 22px;
  border: 2.5px solid rgba(255, 255, 255, 0.25);
  border-top-color: #fff;
  border-radius: 50%;
  animation: spin 0.7s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* ── Secondary link ── */
.secondary-link {
  text-align: center;
  margin-top: 1.5rem;
  font-size: 0.95rem;
  color: var(--gray-500);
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

/* ── Toast ── */
.toast-custom {
  position: fixed;
  top: 1.25rem;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1080;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.8rem 1.1rem;
  border-radius: 12px;
  font-size: 0.92rem;
  font-weight: 500;
  max-width: calc(100% - 2rem);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.18);
  color: #fff;
}

.toast-success {
  background: #16a34a;
}

.toast-error {
  background: #dc2626;
}

.toast-custom i {
  font-size: 1.15rem;
}

.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateX(-50%) translateY(-12px);
}

/* ── Responsive ── */
@media (max-width: 480px) {
  .auth-card {
    padding: 1.75rem 1.25rem 1.5rem;
    border-radius: 14px;
  }

  .brand-logo {
    width: 64px;
    height: 64px;
    border-radius: 18px;
  }

  .brand-name {
    font-size: 1.3rem;
  }

  .welcome-heading {
    font-size: 1.3rem;
  }

  .form-floating-custom .form-control {
    height: 52px;
    font-size: 0.9rem;
  }

  .btn-primary {
    height: 50px;
    font-size: 0.95rem;
  }

  .form-options {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
}

/* ── Dark mode ── */
@media (prefers-color-scheme: dark) {
  .auth-card {
    background: #1e293b;
    border-color: rgba(255, 255, 255, 0.06);
  }

  .brand-logo {
    background: #ffffff;
  }

  .brand-name {
    color: #f1f5f9;
  }

  .welcome-heading {
    color: #f1f5f9;
  }

  .welcome-sub {
    color: #94a3b8;
  }

  .form-floating-custom .form-control {
    background: #0f172a;
    border-color: #334155;
    color: #e2e8f0;
  }

  .form-floating-custom .form-control:focus {
    background: #1e293b;
    border-color: var(--primary);
  }

  .form-floating-custom label {
    color: #64748b;
  }

  .form-check-label {
    color: #94a3b8;
  }

  .secondary-link {
    color: #94a3b8;
  }

  .form-floating-custom .input-icon,
  .form-floating-custom .toggle-password {
    color: #475569;
  }

  .form-floating-custom .form-control:focus ~ .input-icon,
  .form-floating-custom .toggle-password:hover {
    color: var(--primary);
  }
}
</style>

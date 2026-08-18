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

    <!-- Heading -->
    <h2 class="forgot-heading">Forgot Password?</h2>
    <p class="forgot-sub">Enter your email and we'll send you a password reset link.</p>

    <!-- Form -->
    <form @submit.prevent="handleSubmit" novalidate>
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
        <label for="email">Email Address</label>
        <i class="bi bi-envelope input-icon"></i>
        <div v-if="touched.email && errors.email" class="invalid-feedback-custom">
          <i class="bi bi-exclamation-circle"></i> {{ errors.email }}
        </div>
      </div>

      <button type="submit" class="btn-auth" :disabled="loading">
        <span v-if="loading" class="spinner"></span>
        <template v-else><i class="bi bi-send"></i> Send Reset Link</template>
      </button>
    </form>

    <!-- Back to Login -->
    <div class="back-link">
      <RouterLink to="/login">
        <i class="bi bi-arrow-left"></i> Back to Login
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import logo from '../../assets/logo.png'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const form = reactive({ email: '' })
const errors = reactive({ email: '' })
const touched = reactive({ email: false })

const toast = reactive({ show: false, type: 'success', message: '' })
let toastTimer = null

const loading = ref(false)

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
  validateField('email')
  return !errors.email
}

async function mockSendReset() {
  await new Promise((resolve) => setTimeout(resolve, 1400))
}

async function handleSubmit() {
  if (loading.value) return
  if (!validateAll()) return

  loading.value = true
  try {
    await mockSendReset()
    showToast('Password reset link sent to your email!', 'success')
    form.email = ''
    touched.email = false
  } catch (e) {
    showToast('Something went wrong. Please try again.', 'error')
  } finally {
    loading.value = false
  }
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

/* ── Heading ── */
.forgot-heading {
  font-weight: 700;
  font-size: 1.5rem;
  letter-spacing: -0.02em;
  color: var(--navy);
  text-align: center;
  margin-bottom: 0.25rem;
}

.forgot-sub {
  color: var(--gray-500);
  font-size: 0.95rem;
  text-align: center;
  margin-bottom: 1.75rem;
  line-height: 1.5;
}

/* ── Floating label form ── */
.form-floating-custom {
  position: relative;
  margin-bottom: 1.5rem;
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

/* ── Back link ── */
.back-link {
  text-align: center;
  margin-top: 1.5rem;
}

.back-link a {
  color: var(--gray-500);
  font-weight: 500;
  font-size: 0.95rem;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  transition: color var(--transition);
}

.back-link a:hover {
  color: var(--primary);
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

  .forgot-heading {
    font-size: 1.3rem;
  }

  .forgot-sub {
    font-size: 0.85rem;
  }

  .form-floating-custom .form-control {
    height: 52px;
    font-size: 0.9rem;
  }

  .btn-primary {
    height: 50px;
    font-size: 0.95rem;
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

  .forgot-heading {
    color: #f1f5f9;
  }

  .forgot-sub {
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

  .back-link a {
    color: #94a3b8;
  }

  .back-link a:hover {
    color: var(--primary);
  }

  .form-floating-custom .input-icon {
    color: #475569;
  }

  .form-floating-custom .form-control:focus ~ .input-icon {
    color: var(--primary);
  }
}
</style>

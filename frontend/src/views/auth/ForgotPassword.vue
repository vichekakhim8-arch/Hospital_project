<template>
  <div class="auth-card">
    <!-- Brand -->
    <div class="brand">
      <div class="brand-logo">
        <img :src="logo" alt="Smart Hospital Logo" />
      </div>
      <h1 class="brand-name">Smart <span>Hospital</span></h1>
      <p class="brand-tagline">Healthcare Management System</p>
    </div>

    <!-- Heading -->
    <h2 class="auth-heading">Forgot Password?</h2>
    <p class="auth-sub">Enter your email and we'll send you a password reset link.</p>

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
        <i class="bi bi-envelope input-icon" aria-hidden="true"></i>
        <div v-if="touched.email && errors.email" class="invalid-feedback">
          <i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}
        </div>
      </div>

      <button type="submit" class="btn btn-primary btn-auth" :disabled="loading">
        <span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
        <template v-else><i class="bi bi-send" aria-hidden="true"></i> Send Reset Link</template>
      </button>
    </form>

    <!-- Back to Login -->
    <div class="back-link">
      <RouterLink to="/login">
        <i class="bi bi-arrow-left" aria-hidden="true"></i> Back to Login
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import { useToast } from 'vue-toastification'
import { forgotPassword } from '../../services/authService'
import logo from '../../assets/logo.png'

const toast = useToast()
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const form = reactive({ email: '' })
const errors = reactive({ email: '' })
const touched = reactive({ email: false })

const loading = ref(false)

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

async function handleSubmit() {
  if (loading.value) return
  if (!validateAll()) return

  loading.value = true
  try {
    await forgotPassword({ email: form.email.trim() })
    toast.success('Password reset link sent to your email!')
    form.email = ''
    touched.email = false
  } catch (error) {
    toast.error(error?.errors?.email?.[0] || error.message || 'Something went wrong. Please try again.')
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

/* ── Heading ── */
.auth-heading {
  font-weight: 700;
  font-size: 19px;
  letter-spacing: -0.01em;
  color: var(--text-strong);
  text-align: center;
}

.auth-sub {
  color: var(--text-secondary);
  font-size: 13.5px;
  text-align: center;
  margin: 4px 0 1.4rem;
  line-height: 1.5;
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

/* ── Button ── */
.btn-auth {
  width: 100%;
  height: 44px;
  font-size: 14.5px;
  border-radius: 10px;
}

/* ── Back link ── */
.back-link {
  text-align: center;
  margin-top: 1.4rem;
}

.back-link a {
  color: var(--text-secondary);
  font-weight: 500;
  font-size: 14px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  transition: color var(--transition);
}

.back-link a:hover {
  color: var(--primary);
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

  .auth-heading {
    font-size: 17px;
  }
}
</style>
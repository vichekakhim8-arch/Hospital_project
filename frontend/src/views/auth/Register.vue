<template>
  <div class="auth-card">
    <div class="brand">
      <div class="brand-logo">
        <img :src="logo" alt="Smart Hospital Logo" />
      </div>
      <h1 class="brand-name">Smart <span>Hospital</span></h1>
      <p class="brand-tagline">Create a secure staff account</p>
    </div>

    <div class="auth-intro">
      <span class="intro-badge"><i class="bi bi-person-plus" aria-hidden="true"></i> New account</span>
      <p>Join the hospital management platform to manage patients, staff, and operations.</p>
    </div>

    <form @submit.prevent="handleRegister" novalidate>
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

      <div class="form-floating-custom">
        <input
          type="email"
          class="form-control"
          :class="{ 'is-invalid': touched.email && errors.email }"
          id="email"
          v-model="form.email"
          placeholder="Email"
          autocomplete="email"
          @blur="onBlur('email')"
          @input="onInput('email')"
        />
        <label for="email">Email address</label>
        <i class="bi bi-envelope input-icon" aria-hidden="true"></i>
        <div v-if="touched.email && errors.email" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}</div>
      </div>

      <div class="form-floating-custom">
        <select
          class="form-control form-select"
          id="role"
          v-model="form.role"
          style="padding-top: 1.2rem"
          @blur="onBlur('role')"
          @change="onInput('role')"
        >
          <option value="" disabled>Select role</option>
          <option>Patient</option>
        </select>
        <label for="role" class="active-label">Role</label>
        <i class="bi bi-person-badge input-icon" aria-hidden="true"></i>
        <div v-if="touched.role && errors.role" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.role }}</div>
      </div>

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
      </div>

      <div class="form-floating-custom">
        <input
          :type="showPassword ? 'text' : 'password'"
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
        <i class="bi bi-shield-lock input-icon" aria-hidden="true"></i>
        <div v-if="touched.confirm && errors.confirm" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.confirm }}</div>
      </div>

      <button type="submit" class="btn btn-primary btn-auth" :disabled="loading">
        <span v-if="loading" class="btn-spinner" aria-hidden="true"></span>
        <template v-else><i class="bi bi-person-plus" aria-hidden="true"></i> Create account</template>
      </button>
    </form>

    <div class="secondary-link">
      Already have an account? <RouterLink to="/login">Sign in</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore, getDashboardRouteForRole } from '../../stores/authStore'
import logo from '../../assets/logo.png'

const router = useRouter()
const authStore = useAuthStore()
const toast = useToast()

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const form = reactive({ name: '', email: '', role: 'Patient', password: '', confirm: '' })
const errors = reactive({ name: '', email: '', role: '', password: '', confirm: '' })
const touched = reactive({ name: false, email: false, role: false, password: false, confirm: false })
const loading = ref(false)
const showPassword = ref(false)

function validateField(f) {
  if (f === 'name') errors.name = form.name ? '' : 'Name is required'
  if (f === 'email') {
    if (!form.email) errors.email = 'Email is required'
    else if (!EMAIL_RE.test(form.email)) errors.email = 'Enter a valid email'
    else errors.email = ''
  }
  if (f === 'role') errors.role = form.role ? '' : 'Please select a role'
  if (f === 'password') {
    if (!form.password) errors.password = 'Password is required'
    else if (form.password.length < 6) errors.password = 'Min 6 characters'
    else errors.password = ''
  }
  if (f === 'confirm') errors.confirm = form.confirm === form.password ? '' : 'Passwords do not match'
}

function onBlur(f) { touched[f] = true; validateField(f) }
function onInput(f) { if (touched[f]) validateField(f) }

function validateAll() {
  Object.keys(form).forEach((f) => { touched[f] = true; validateField(f) })
  return !Object.values(errors).some(Boolean)
}

async function handleRegister() {
  if (loading.value || !validateAll()) return
  loading.value = true
  try {
    const result = await authStore.register({
      name: form.name,
      email: form.email,
      password: form.password,
      password_confirmation: form.confirm,
      role: 'patient',
    })
    toast.success('Account created successfully!')
    setTimeout(() => router.push(getDashboardRouteForRole(result.user?.role)), 450)
  } catch (e) {
    toast.error(e.message || 'Something went wrong. Please try again.')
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
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.16);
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
.form-floating-custom .form-control:not(:placeholder-shown) ~ label,
.form-floating-custom label.active-label {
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
}

.form-floating-custom .toggle-password:hover {
  color: var(--gray-600);
}

.btn-auth {
  width: 100%;
  height: 44px;
  font-size: 14.5px;
  border-radius: 10px;
  margin-top: 0.4rem;
}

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
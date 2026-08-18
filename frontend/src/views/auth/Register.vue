<template>
  <div class="auth-card">
    <div class="brand">
      <div class="brand-logo">
        <img :src="logo" alt="Smart Hospital Logo" />
      </div>
      <h1 class="brand-name">Smart <span>Hospital</span></h1>
      <p class="brand-tagline">Create your account</p>
    </div>

    <form @submit.prevent="handleRegister" novalidate>
      <div class="form-floating-custom">
        <input type="text" class="form-control" :class="{ 'is-invalid': touched.name && errors.name }"
          id="name" v-model="form.name" placeholder="Full name" @blur="onBlur('name')" @input="onInput('name')" />
        <label for="name">Full Name</label>
        <i class="bi bi-person input-icon"></i>
        <div v-if="touched.name && errors.name" class="invalid-feedback-custom"><i class="bi bi-exclamation-circle"></i> {{ errors.name }}</div>
      </div>

      <div class="form-floating-custom">
        <input type="email" class="form-control" :class="{ 'is-invalid': touched.email && errors.email }"
          id="email" v-model="form.email" placeholder="Email" @blur="onBlur('email')" @input="onInput('email')" />
        <label for="email">Email</label>
        <i class="bi bi-envelope input-icon"></i>
        <div v-if="touched.email && errors.email" class="invalid-feedback-custom"><i class="bi bi-exclamation-circle"></i> {{ errors.email }}</div>
      </div>

      <div class="form-floating-custom">
        <select class="form-control" id="role" v-model="form.role" style="padding-top:1.5rem">
          <option value="" disabled>Select role</option>
          <option>Doctor</option>
          <option>Nurse</option>
          <option>Receptionist</option>
          <option>Lab Technician</option>
        </select>
        <label for="role" class="active-label">Role</label>
        <i class="bi bi-person-badge input-icon"></i>
        <div v-if="touched.role && errors.role" class="invalid-feedback-custom"><i class="bi bi-exclamation-circle"></i> {{ errors.role }}</div>
      </div>

      <div class="form-floating-custom">
        <input :type="showPassword ? 'text' : 'password'" class="form-control" :class="{ 'is-invalid': touched.password && errors.password }"
          id="password" v-model="form.password" placeholder="Password" @blur="onBlur('password')" @input="onInput('password')" />
        <label for="password">Password</label>
        <button type="button" class="toggle-password" @click="showPassword = !showPassword" tabindex="-1">
          <i :class="showPassword ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
        </button>
        <div v-if="touched.password && errors.password" class="invalid-feedback-custom"><i class="bi bi-exclamation-circle"></i> {{ errors.password }}</div>
      </div>

      <div class="form-floating-custom">
        <input :type="showPassword ? 'text' : 'password'" class="form-control" :class="{ 'is-invalid': touched.confirm && errors.confirm }"
          id="confirm" v-model="form.confirm" placeholder="Confirm password" @blur="onBlur('confirm')" @input="onInput('confirm')" />
        <label for="confirm">Confirm Password</label>
        <i class="bi bi-shield-lock input-icon"></i>
        <div v-if="touched.confirm && errors.confirm" class="invalid-feedback-custom"><i class="bi bi-exclamation-circle"></i> {{ errors.confirm }}</div>
      </div>

      <button type="submit" class="btn-auth" :disabled="loading">
        <span v-if="loading" class="spinner"></span>
        <template v-else><i class="bi bi-person-plus"></i> Create Account</template>
      </button>
    </form>

    <div class="secondary-link">
      Already have an account? <RouterLink to="/login">Sign In</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { RouterLink } from 'vue-router'
import logo from '../../assets/logo.png'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const form = reactive({ name: '', email: '', role: '', password: '', confirm: '' })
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
  Object.keys(form).forEach(f => { touched[f] = true; validateField(f) })
  return !Object.values(errors).some(Boolean)
}

async function handleRegister() {
  if (loading.value || !validateAll()) return
  loading.value = true
  await new Promise(r => setTimeout(r, 1200))
  loading.value = false
  alert('Registration submitted (demo).')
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
.brand { display: flex; flex-direction: column; align-items: center; text-align: center; gap: 0.35rem; margin-bottom: 1.5rem; }
.brand-logo { width: 76px; height: 76px; background: #fff; border: 1px solid var(--gray-200); border-radius: 20px; display: flex; align-items: center; justify-content: center; box-shadow: 0 10px 26px rgba(37, 99, 235, 0.18); overflow: hidden; margin-bottom: 0.35rem; }
.brand-logo img { width: 100%; height: 100%; object-fit: contain; padding: 10px; }
.brand-name { font-weight: 700; font-size: 1.5rem; letter-spacing: -0.02em; color: var(--navy); line-height: 1.1; }
.brand-name span { color: var(--primary); }
.brand-tagline { font-size: 0.8rem; font-weight: 400; color: var(--gray-500); }
.form-floating-custom { position: relative; margin-bottom: 1.1rem; }
.form-floating-custom .form-control { height: 56px; width: 100%; padding: 1.5rem 2.75rem 0.5rem 1rem; border: 1.5px solid var(--gray-200); border-radius: 12px; font-size: 0.95rem; font-weight: 450; background: var(--gray-50); color: var(--gray-800); transition: all var(--transition); box-shadow: var(--shadow-input); }
.form-floating-custom .form-control:focus { border-color: var(--primary); background: #fff; box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12); outline: none; }
.form-floating-custom .form-control.is-invalid { border-color: #dc3545; box-shadow: 0 0 0 4px rgba(220, 53, 69, 0.10); }
.form-floating-custom label { position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); font-size: 0.95rem; font-weight: 450; color: var(--gray-400); pointer-events: none; transition: all var(--transition); transform-origin: left center; }
.form-floating-custom .form-control:focus ~ label,
.form-floating-custom .form-control:not(:placeholder-shown) ~ label,
.form-floating-custom label.active-label { top: 0.6rem; transform: translateY(0) scale(0.78); color: var(--primary); font-weight: 500; }
.form-floating-custom select.form-control { appearance: none; background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' fill='%2364748b' viewBox='0 0 16 16'%3E%3Cpath d='M7.247 11.14 2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z'/%3E%3C/svg%3E"); background-repeat: no-repeat; background-position: right 1rem center; padding-right: 2.5rem; }
.form-floating-custom .input-icon { position: absolute; right: 1rem; top: 50%; transform: translateY(-50%); color: var(--gray-400); font-size: 1.1rem; pointer-events: none; }
.form-floating-custom .toggle-password { position: absolute; right: 1rem; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--gray-400); font-size: 1.1rem; padding: 0.25rem; cursor: pointer; }
.invalid-feedback-custom { font-size: 0.8rem; color: #dc3545; margin-top: 0.35rem; display: flex; align-items: center; gap: 0.3rem; }
.btn-auth { width: 100%; height: 54px; border: none; border-radius: 12px; background: var(--primary); color: #fff; font-weight: 600; font-size: 1rem; transition: all var(--transition); display: flex; align-items: center; justify-content: center; gap: 0.6rem; box-shadow: 0 6px 20px rgba(37, 99, 235, 0.30); }
.btn-auth:hover:not(:disabled) { background: var(--primary-dark); transform: translateY(-2px); }
.btn-auth:disabled { opacity: 0.7; cursor: not-allowed; }
.btn-auth .spinner { width: 22px; height: 22px; border: 2.5px solid rgba(255, 255, 255, 0.25); border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
@keyframes spin { to { transform: rotate(360deg); } }
.secondary-link { text-align: center; margin-top: 1.5rem; font-size: 0.95rem; color: var(--gray-500); }
.secondary-link a { color: var(--primary); font-weight: 600; text-decoration: none; }
.secondary-link a:hover { text-decoration: underline; }
@media (prefers-color-scheme: dark) {
  .auth-card { background: #1e293b; border-color: rgba(255, 255, 255, 0.06); }
  .brand-name { color: #f1f5f9; }
  .form-floating-custom .form-control { background: #0f172a; border-color: #334155; color: #e2e8f0; }
  .form-floating-custom .form-control:focus { background: #1e293b; }
  .form-floating-custom label { color: #64748b; }
  .secondary-link { color: #94a3b8; }
}
</style>

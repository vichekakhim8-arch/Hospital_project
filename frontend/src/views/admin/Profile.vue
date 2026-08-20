<template>
  <div class="page">
    <PageHeader title="My Profile" subtitle="Your account details and preferences." />

    <LoadingState v-if="loading" text="Loading profile…" :rows="3" />

    <div v-else class="profile-layout">
      <!-- Profile card -->
      <div class="card card-pad">
        <div class="profile-hero">
          <div class="avatar lg ring">{{ getInitials(profile?.name) }}</div>
          <div class="profile-id">
            <div class="profile-name">{{ profile?.name || '—' }}</div>
            <div class="profile-meta">{{ profile?.email || '—' }}</div>
            <div class="profile-meta"><span class="badge badge-info">{{ statusLabel(profile?.role) }}</span></div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="profile-grid">
          <div class="profile-field">
            <span class="profile-label">User ID</span>
            <span class="profile-value">#{{ profile?.id || '—' }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Role</span>
            <span class="profile-value">{{ statusLabel(profile?.role) }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Member since</span>
            <span class="profile-value">{{ profile?.created_at ? formatDate(profile.created_at) : '—' }}</span>
          </div>
        </div>
      </div>

      <!-- Edit form -->
      <div class="card card-pad">
        <h3 class="card-title">Edit Profile</h3>
        <form @submit.prevent="saveProfile" novalidate>
          <div class="form-group">
            <label class="form-label" for="pf-name">Full name</label>
            <input id="pf-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="Your full name" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="pf-email">Email address</label>
            <input id="pf-email" class="form-control" type="email" :class="{ 'is-invalid': errors.email }" v-model="form.email" placeholder="you@hospital.com" />
            <div v-if="errors.email" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="pf-password">New password <span class="muted" style="font-weight: 400">(leave blank to keep current)</span></label>
            <input id="pf-password" class="form-control" type="password" v-model="form.password" autocomplete="new-password" />
          </div>
          <div class="flex items-center justify-between" style="margin-top: 0.5rem">
            <span class="muted" style="font-size: 13px">Changes are applied to your account immediately.</span>
            <button class="btn btn-primary" type="submit" :disabled="saving">
              <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
              <i v-else class="bi bi-check2" aria-hidden="true"></i>
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { useUserStore } from '../../stores/userStore'
import { getInitials, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()
const authStore = useAuthStore()
const userStore = useUserStore()

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const loading = ref(false)
const saving = ref(false)
const profile = ref(null)
const errors = ref({})

const form = reactive({ name: '', email: '', password: '' })

async function load() {
  loading.value = true
  try {
    const user = await authStore.fetchProfile()
    profile.value = user ?? authStore.user
    if (profile.value) {
      form.name = profile.value.name || ''
      form.email = profile.value.email || ''
    }
  } catch (error) {
    profile.value = authStore.user
    if (profile.value) {
      form.name = profile.value.name || ''
      form.email = profile.value.email || ''
    }
  } finally {
    loading.value = false
  }
}

async function saveProfile() {
  if (saving.value) return
  const errs = {}
  if (!form.name.trim()) errs.name = 'Name is required'
  if (!form.email.trim()) errs.email = 'Email is required'
  errors.value = errs
  if (Object.keys(errs).length) return
  saving.value = true
  try {
    const payload = { name: form.name.trim(), email: form.email.trim() }
    if (form.password) payload.password = form.password
    const updated = await userStore.editUser(profile.value.id, payload)
    const next = updated?.name ? updated : { ...profile.value, name: payload.name, email: payload.email }
    authStore.setUser(next)
    profile.value = next
    form.password = ''
    toast.success('Profile updated successfully')
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.profile-layout {
  display: grid;
  grid-template-columns: 340px 1fr;
  gap: 1.25rem;
  align-items: start;
}

@media (max-width: 860px) {
  .profile-layout {
    grid-template-columns: 1fr;
  }
}

.profile-hero {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.profile-id {
  flex: 1;
  min-width: 180px;
}

.profile-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-strong);
}

.profile-meta {
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 2px;
}

.profile-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
  gap: 1rem;
}

.profile-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.profile-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.profile-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-strong);
}

.card-title {
  font-size: 15px;
  font-weight: 700;
  color: var(--text-strong);
  margin-bottom: 0.85rem;
}
</style>
<template>
  <div class="page">
    <div class="split-2">
      <!-- Profile card -->
      <div class="card card-pad">
        <LoadingState v-if="loading" :rows="4" />
        <ErrorState v-else-if="error" :message="error" @retry="fetchProfile" />
        <template v-else>
          <div class="profile-head">
            <div class="avatar lg ring">{{ getInitials(user.name) }}</div>
            <div class="text-center" style="margin-top: 0.9rem">
              <div class="strong" style="font-size: 18px">{{ user.name || '–' }}</div>
              <div class="muted" style="font-size: 13px">{{ roleLabel }}</div>
              <div class="mt-3"><span class="badge badge-success"><i class="bi bi-patch-check" aria-hidden="true"></i> Verified</span></div>
            </div>
          </div>
          <hr class="divider" />
          <div class="info-row"><i class="bi bi-envelope" aria-hidden="true"></i><span>{{ user.email || '–' }}</span></div>
          <div class="info-row"><i class="bi bi-person-badge" aria-hidden="true"></i><span>{{ roleLabel }}</span></div>
          <hr class="divider" />
          <button class="btn btn-primary btn-block" type="button" @click="openEdit">
            <i class="bi bi-pencil-square" aria-hidden="true"></i>
            Edit Profile
          </button>
        </template>
      </div>

      <!-- Tabs / details -->
      <div class="card card-pad">
        <div class="tabs" style="margin-bottom: 1.25rem" role="tablist" aria-label="Profile sections">
          <button class="tab" :class="{ active: activeTab === 'about' }" type="button" @click="activeTab = 'about'"><i class="bi bi-person" aria-hidden="true"></i> About</button>
          <button class="tab" :class="{ active: activeTab === 'security' }" type="button" @click="activeTab = 'security'"><i class="bi bi-shield-lock" aria-hidden="true"></i> Security</button>
        </div>

        <!-- About -->
        <div v-show="activeTab === 'about'">
          <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
          <div class="form-group">
            <label class="form-label" for="p-name">Full Name</label>
            <input id="p-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="profile.name" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="p-email">Email</label>
            <input id="p-email" class="form-control" type="email" :class="{ 'is-invalid': errors.email }" v-model="profile.email" />
            <div v-if="errors.email" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}</div>
          </div>
          <button class="btn btn-outline btn-block mt-3" type="button" @click="saveProfile" :disabled="saving">
            <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
            <i v-else class="bi bi-check2" aria-hidden="true"></i>
            Save Changes
          </button>
        </div>

        <!-- Security -->
        <div v-show="activeTab === 'security'">
          <div v-if="passErrors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ passErrors.form }}</div>
          <div class="form-group">
            <label class="form-label" for="p-current">Current Password</label>
            <input id="p-current" class="form-control" type="password" :class="{ 'is-invalid': passErrors.current_password }" v-model="passForm.current" autocomplete="current-password" />
            <div v-if="passErrors.current_password" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ passErrors.current_password }}</div>
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="p-new">New Password</label>
              <input id="p-new" class="form-control" type="password" :class="{ 'is-invalid': passErrors.password }" v-model="passForm.next" autocomplete="new-password" />
              <div v-if="passErrors.password" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ passErrors.password }}</div>
            </div>
            <div class="form-group">
              <label class="form-label" for="p-confirm">Confirm Password</label>
              <input id="p-confirm" class="form-control" type="password" :class="{ 'is-invalid': passErrors.password_confirmation }" v-model="passForm.confirm" autocomplete="new-password" />
              <div v-if="passErrors.password_confirmation" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ passErrors.password_confirmation }}</div>
            </div>
          </div>
          <button class="btn btn-primary" type="button" @click="changePassword" :disabled="saving">
            <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
            <i v-else class="bi bi-key" aria-hidden="true"></i>
            Update Password
          </button>
        </div>
      </div>
    </div>

    <!-- Edit profile modal -->
    <AppModal v-model="showEdit" title="Edit Profile">
      <div v-if="editErrors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ editErrors.form }}</div>
      <div class="form-group">
        <label class="form-label" for="e-name">Full Name</label>
        <input id="e-name" class="form-control" :class="{ 'is-invalid': editErrors.name }" v-model="editForm.name" />
        <div v-if="editErrors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ editErrors.name }}</div>
      </div>
      <div class="form-group">
        <label class="form-label" for="e-email">Email</label>
        <input id="e-email" class="form-control" type="email" :class="{ 'is-invalid': editErrors.email }" v-model="editForm.email" />
        <div v-if="editErrors.email" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ editErrors.email }}</div>
      </div>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showEdit = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="confirmEdit" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Profile
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getProfile, updateProfile } from '../../services/authService'
import { useAuthStore } from '../../stores/authStore'
import { mapServerErrors } from '../../utils/validators.js'
import { getInitials } from '../../utils/formatters.js'
import { ROLE_LABELS } from '../../utils/constants.js'

const toast = useToast()
const auth = useAuthStore()

const activeTab = ref('about')
const loading = ref(false)
const error = ref('')
const saving = ref(false)
const showEdit = ref(false)

const user = ref({ id: null, name: '', email: '', role: '' })

const roleLabel = computed(() => {
  const role = user.value.role
  if (!role) return '–'
  return ROLE_LABELS[role] || role
})

const profile = reactive({
  name: '',
  email: '',
})

const editForm = reactive({
  name: '',
  email: '',
})

const passForm = reactive({ current: '', next: '', confirm: '' })

const errors = ref({})
const passErrors = ref({})
const editErrors = ref({})

function applyToAuth(payload) {
  if (auth.user) {
    auth.persist(auth.token, { ...auth.user, ...payload })
  }
}

async function fetchProfile() {
  loading.value = true
  error.value = ''
  try {
    const res = await getProfile()
    const u = res?.user ?? res?.data?.user ?? res ?? {}
    user.value = {
      id: u.id ?? null,
      name: u.name || '',
      email: u.email || '',
      role: u.role || '',
    }
    profile.name = user.value.name
    profile.email = user.value.email
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchProfile)

async function saveProfile() {
  if (saving.value) return
  saving.value = true
  errors.value = {}
  try {
    const payload = { name: profile.name, email: profile.email }
    await updateProfile(payload)
    user.value.name = payload.name
    user.value.email = payload.email
    applyToAuth(payload)
    toast.success('Profile saved successfully')
  } catch (e) {
    if (e.status === 422 && e.errors) errors.value = mapServerErrors(e.errors)
    else errors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}

async function changePassword() {
  if (saving.value) return
  if (!passForm.current) {
    toast.error('Enter your current password')
    return
  }
  if (passForm.next.length < 8) {
    toast.error('New password must be at least 8 characters')
    return
  }
  if (passForm.next !== passForm.confirm) {
    toast.error('Passwords do not match')
    return
  }
  saving.value = true
  passErrors.value = {}
  try {
    await updateProfile({
      current_password: passForm.current,
      password: passForm.next,
      password_confirmation: passForm.confirm,
    })
    passForm.current = ''
    passForm.next = ''
    passForm.confirm = ''
    toast.success('Password updated successfully')
  } catch (e) {
    if (e.status === 422 && e.errors) passErrors.value = mapServerErrors(e.errors)
    else passErrors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}

function openEdit() {
  editForm.name = user.value.name
  editForm.email = user.value.email
  editErrors.value = {}
  showEdit.value = true
}

async function confirmEdit() {
  if (saving.value) return
  saving.value = true
  editErrors.value = {}
  try {
    const payload = { name: editForm.name, email: editForm.email }
    await updateProfile(payload)
    user.value.name = payload.name
    user.value.email = payload.email
    profile.name = payload.name
    profile.email = payload.email
    applyToAuth(payload)
    toast.success('Profile updated successfully')
    showEdit.value = false
  } catch (e) {
    if (e.status === 422 && e.errors) editErrors.value = mapServerErrors(e.errors)
    else editErrors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.profile-head {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.45rem 0;
  color: var(--text-muted);
  font-size: 14px;
}

.info-row i {
  color: var(--primary);
  font-size: 1.05rem;
}

.text-center {
  text-align: center;
}

.form-error {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--danger-soft);
  color: var(--danger);
  border-radius: var(--radius-sm);
  padding: 0.6rem 0.8rem;
  font-size: 13px;
  margin-bottom: 0.9rem;
}
</style>
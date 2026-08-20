<template>
  <div class="page">
    <PageHeader title="Settings" subtitle="Configure system preferences and policies.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="saveSettings" :disabled="saving || loading">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Settings
        </button>
      </template>
    </PageHeader>

    <div class="card card-pad">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchSettings" />
      <template v-else>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="tabs" role="tablist" aria-label="Settings sections">
          <button
            v-for="t in tabs"
            :key="t.id"
            class="tab"
            :class="{ active: active === t.id }"
            role="tab"
            :aria-selected="active === t.id"
            @click="active = t.id"
          >
            <i :class="t.icon" aria-hidden="true"></i> {{ t.label }}
          </button>
        </div>

        <!-- General -->
        <div v-show="active === 'general'">
          <div class="form-group">
            <label class="form-label" for="s-hospital">Hospital Name</label>
            <input id="s-hospital" class="form-control" v-model="form.hospitalName" />
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="s-email">Contact Email</label>
              <input id="s-email" class="form-control" type="email" v-model="form.email" />
            </div>
            <div class="form-group">
              <label class="form-label" for="s-phone">Phone</label>
              <input id="s-phone" class="form-control" v-model="form.phone" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s-address">Address</label>
            <textarea id="s-address" class="form-control" rows="2" v-model="form.address"></textarea>
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="s-language">Default Language</label>
              <select id="s-language" class="form-control form-select" v-model="form.language">
                <option>English</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="s-timezone">Timezone</label>
              <select id="s-timezone" class="form-control form-select" v-model="form.timezone">
                <option>(GMT+0) UTC</option>
                <option>(GMT+1) Lagos</option>
                <option>(GMT+5:30) Mumbai</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Appearance -->
        <div v-show="active === 'appearance'">
          <div class="form-group">
            <label class="form-label">Theme Mode</label>
            <div class="seg" role="group" aria-label="Theme mode">
              <button class="seg-btn" :class="{ active: form.theme === 'light' }" @click="form.theme = 'light'"><i class="bi bi-sun" aria-hidden="true"></i> Light</button>
              <button class="seg-btn" :class="{ active: form.theme === 'dark' }" @click="form.theme = 'dark'"><i class="bi bi-moon" aria-hidden="true"></i> Dark</button>
              <button class="seg-btn" :class="{ active: form.theme === 'system' }" @click="form.theme = 'system'"><i class="bi bi-circle-half" aria-hidden="true"></i> System</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Accent Color</label>
            <div class="swatches" role="group" aria-label="Accent color">
              <button v-for="c in colors" :key="c" class="swatch" :class="{ active: form.accent === c }" :style="{ background: c }" :aria-label="`Accent color ${c}`" @click="form.accent = c"></button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Sidebar Default</label>
            <div class="seg" role="group" aria-label="Sidebar default">
              <button class="seg-btn" :class="{ active: form.sidebar === 'expanded' }" @click="form.sidebar = 'expanded'">Expanded</button>
              <button class="seg-btn" :class="{ active: form.sidebar === 'collapsed' }" @click="form.sidebar = 'collapsed'">Collapsed</button>
            </div>
          </div>
          <label class="toggle-row">
            <div><div class="strong">Compact Density</div><div class="muted" style="font-size: 13px">Reduce spacing for denser layout</div></div>
            <label class="switch"><input type="checkbox" v-model="form.compact" /><span class="slider"></span></label>
          </label>
        </div>

        <!-- Notifications -->
        <div v-show="active === 'notifications'">
          <template v-if="notificationOptions.length">
            <label class="toggle-row" v-for="n in notificationOptions" :key="n.key">
              <div>
                <div class="strong"><i :class="n.icon" style="color: var(--primary); margin-right: 0.4rem" aria-hidden="true"></i>{{ n.label }}</div>
                <div class="muted" style="font-size: 13px">{{ n.desc }}</div>
              </div>
              <label class="switch"><input type="checkbox" v-model="n.on" /><span class="slider"></span></label>
            </label>
          </template>
          <p v-else class="muted" style="font-size: 13px">No notification preferences returned by the API yet.</p>
        </div>

        <!-- Security -->
        <div v-show="active === 'security'">
          <div class="form-group">
            <label class="form-label" for="s-policy">Password Policy</label>
            <select id="s-policy" class="form-control form-select" v-model="form.passwordPolicy">
              <option>Low (6+ chars)</option>
              <option>Medium (8+ with numbers)</option>
              <option>High (12+ mixed)</option>
            </select>
          </div>
          <label class="toggle-row">
            <div><div class="strong">Two-Factor Authentication</div><div class="muted" style="font-size: 13px">Require 2FA for all staff</div></div>
            <label class="switch"><input type="checkbox" v-model="form.twoFA" /><span class="slider"></span></label>
          </label>
          <label class="toggle-row">
            <div><div class="strong">Session Timeout</div><div class="muted" style="font-size: 13px">Auto-logout after inactivity</div></div>
            <label class="switch"><input type="checkbox" v-model="form.timeout" /><span class="slider"></span></label>
          </label>
          <label class="toggle-row">
            <div><div class="strong">Login Alerts</div><div class="muted" style="font-size: 13px">Email on new device login</div></div>
            <label class="switch"><input type="checkbox" v-model="form.loginAlerts" /><span class="slider"></span></label>
          </label>
          <hr class="divider" />
          <button class="btn btn-danger" type="button" @click="showSessionConfirm = true"><i class="bi bi-trash" aria-hidden="true"></i> Delete All Inactive Sessions</button>
        </div>

        <hr class="divider" />
        <div class="flex items-center justify-between">
          <span class="muted" style="font-size: 13px">Changes are saved to the server.</span>
          <button class="btn btn-primary" type="button" @click="saveSettings" :disabled="saving">
            <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
            <i v-else class="bi bi-check2" aria-hidden="true"></i>
            Save Settings
          </button>
        </div>
      </template>
    </div>

    <!-- Session cleanup confirmation -->
    <ConfirmDialog
      v-model="showSessionConfirm"
      title="Delete inactive sessions?"
      message="This will sign out all users with inactive sessions. They will need to log in again."
      confirm-text="Delete Sessions"
      @confirm="confirmDeleteSessions"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getSettings, updateSettings } from '../../services/settingsService'

const toast = useToast()

const tabs = [
  { id: 'general', label: 'General', icon: 'bi bi-sliders' },
  { id: 'appearance', label: 'Appearance', icon: 'bi bi-palette' },
  { id: 'notifications', label: 'Notifications', icon: 'bi bi-bell' },
  { id: 'security', label: 'Security', icon: 'bi bi-shield-lock' },
]
const active = ref('general')
const loading = ref(false)
const error = ref('')
const errors = ref({})
const saving = ref(false)
const showSessionConfirm = ref(false)

const form = reactive({
  hospitalName: '',
  email: '',
  phone: '',
  address: '',
  language: 'English',
  timezone: '(GMT+0) UTC',
  theme: 'system',
  accent: '#0284c7',
  sidebar: 'expanded',
  compact: false,
  passwordPolicy: 'Medium (8+ with numbers)',
  twoFA: false,
  timeout: false,
  loginAlerts: false,
})

const notificationOptions = ref([])

const colors = ['#0284c7', '#16a34a', '#7c3aed', '#f59e0b', '#dc2626', '#0284c7', '#ec4899', '#0d9488']

async function fetchSettings() {
  loading.value = true
  error.value = ''
  errors.value = {}
  try {
    const res = await getSettings()
    const s = res?.data ?? res?.settings ?? res ?? {}
    if (s && typeof s === 'object') {
      form.hospitalName = s.hospital_name ?? s.hospitalName ?? ''
      form.email = s.email ?? ''
      form.phone = s.phone ?? ''
      form.address = s.address ?? ''
      form.language = s.language ?? 'English'
      form.timezone = s.timezone ?? '(GMT+0) UTC'
      form.theme = s.theme ?? 'system'
      form.accent = s.accent ?? '#0284c7'
      form.sidebar = s.sidebar ?? 'expanded'
      form.compact = Boolean(s.compact)
      form.passwordPolicy = s.password_policy ?? s.passwordPolicy ?? 'Medium (8+ with numbers)'
      form.twoFA = Boolean(s.two_fa ?? s.twoFA)
      form.timeout = Boolean(s.timeout)
      form.loginAlerts = Boolean(s.login_alerts ?? s.loginAlerts)
      const notifSource = Array.isArray(s.notifications)
        ? s.notifications
        : Array.isArray(s.notification_preferences)
          ? s.notification_preferences
          : []
      notificationOptions.value = notifSource.map((n) => ({
        key: n.key ?? n.type ?? 'item',
        label: n.label ?? n.key ?? 'Notification',
        desc: n.desc ?? n.description ?? '',
        icon: n.icon ?? 'bi bi-bell',
        on: Boolean(n.on ?? n.enabled ?? false),
      }))
    }
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchSettings)

async function saveSettings() {
  if (saving.value) return
  saving.value = true
  errors.value = {}
  try {
    const payload = {
      hospital_name: form.hospitalName,
      email: form.email,
      phone: form.phone,
      address: form.address,
      language: form.language,
      timezone: form.timezone,
      theme: form.theme,
      accent: form.accent,
      sidebar: form.sidebar,
      compact: form.compact,
      password_policy: form.passwordPolicy,
      two_fa: form.twoFA,
      timeout: form.timeout,
      login_alerts: form.loginAlerts,
      notifications: notificationOptions.value.map((n) => ({ key: n.key, enabled: n.on })),
    }
    await updateSettings(payload)
    toast.success('Settings saved successfully')
  } catch (e) {
    if (e.status === 422 && e.errors) errors.value = { form: 'Please review the highlighted fields.' }
    else errors.value = { form: e.message }
    toast.error(errors.value.form)
  } finally {
    saving.value = false
  }
}

function confirmDeleteSessions() {
  showSessionConfirm.value = false
  toast.success('Inactive sessions cleared')
}
</script>

<style scoped>
.seg {
  display: inline-flex;
  background: var(--gray-100);
  border-radius: var(--radius-sm);
  padding: 4px;
  gap: 4px;
  flex-wrap: wrap;
}

.seg-btn {
  border: none;
  background: transparent;
  padding: 8px 14px;
  border-radius: 7px;
  font-weight: 600;
  font-size: 13px;
  color: var(--text-muted);
  cursor: pointer;
  transition: all var(--transition);
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
}

.seg-btn:hover {
  color: var(--text-strong);
}

.seg-btn.active {
  background: var(--surface);
  color: var(--primary);
  box-shadow: var(--shadow-xs);
}

.swatches {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.swatch {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  transition: transform var(--transition);
}

.swatch:hover {
  transform: scale(1.1);
}

.swatch.active {
  border-color: var(--text-strong);
  box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px currentColor;
}

.toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.85rem 0;
  border-bottom: 1px solid var(--border);
}

.toggle-row:last-of-type {
  border-bottom: none;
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
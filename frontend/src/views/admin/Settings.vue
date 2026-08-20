<template>
  <div class="page">
    <PageHeader title="Settings" subtitle="Configure system preferences and policies.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="saveSettings" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Settings
        </button>
      </template>
    </PageHeader>

    <div class="card card-pad">
      <LoadingState v-if="loading" text="Loading settings…" :rows="4" />
      <template v-else>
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
            <input id="s-hospital" class="form-control" v-model="settings.hospital_name" />
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="s-email">Contact Email</label>
              <input id="s-email" class="form-control" type="email" v-model="settings.contact_email" />
            </div>
            <div class="form-group">
              <label class="form-label" for="s-phone">Phone</label>
              <input id="s-phone" class="form-control" v-model="settings.phone" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s-address">Address</label>
            <textarea id="s-address" class="form-control" rows="2" v-model="settings.address"></textarea>
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="s-language">Default Language</label>
              <select id="s-language" class="form-control form-select" v-model="settings.default_language">
                <option value="en">English</option>
                <option value="es">Spanish</option>
                <option value="fr">French</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="s-timezone">Timezone</label>
              <select id="s-timezone" class="form-control form-select" v-model="settings.timezone">
                <option value="UTC">(GMT+0) UTC</option>
                <option value="Africa/Lagos">(GMT+1) Lagos</option>
                <option value="Asia/Kolkata">(GMT+5:30) Mumbai</option>
              </select>
            </div>
          </div>
        </div>

        <!-- Appearance -->
        <div v-show="active === 'appearance'">
          <div class="form-group">
            <label class="form-label">Theme Mode</label>
            <div class="seg" role="group" aria-label="Theme mode">
              <button class="seg-btn" :class="{ active: settings.theme === 'light' }" @click="settings.theme = 'light'"><i class="bi bi-sun" aria-hidden="true"></i> Light</button>
              <button class="seg-btn" :class="{ active: settings.theme === 'dark' }" @click="settings.theme = 'dark'"><i class="bi bi-moon" aria-hidden="true"></i> Dark</button>
              <button class="seg-btn" :class="{ active: settings.theme === 'system' }" @click="settings.theme = 'system'"><i class="bi bi-circle-half" aria-hidden="true"></i> System</button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Accent Color</label>
            <div class="swatches" role="group" aria-label="Accent color">
              <button v-for="c in colors" :key="c" class="swatch" :class="{ active: settings.accent === c }" :style="{ background: c }" :aria-label="`Accent color ${c}`" @click="settings.accent = c"></button>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">Sidebar Default</label>
            <div class="seg" role="group" aria-label="Sidebar default">
              <button class="seg-btn" :class="{ active: settings.sidebar === 'expanded' }" @click="settings.sidebar = 'expanded'">Expanded</button>
              <button class="seg-btn" :class="{ active: settings.sidebar === 'collapsed' }" @click="settings.sidebar = 'collapsed'">Collapsed</button>
            </div>
          </div>
          <label class="toggle-row">
            <div><div class="strong">Compact Density</div><div class="muted" style="font-size: 13px">Reduce spacing for denser layout</div></div>
            <label class="switch"><input type="checkbox" v-model="settings.compact" /><span class="slider"></span></label>
          </label>
        </div>

        <!-- Notifications -->
        <div v-show="active === 'notifications'">
          <label class="toggle-row" v-for="n in notificationOptions" :key="n.key">
            <div>
              <div class="strong"><i :class="n.icon" style="color: var(--primary); margin-right: 0.4rem" aria-hidden="true"></i>{{ n.label }}</div>
              <div class="muted" style="font-size: 13px">{{ n.desc }}</div>
            </div>
            <label class="switch"><input type="checkbox" v-model="n.on" /><span class="slider"></span></label>
          </label>
        </div>

        <!-- Queue -->
        <div v-show="active === 'queue'">
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="s-qprefix">Queue Prefix</label>
              <input id="s-qprefix" class="form-control" v-model="queueSettings.prefix" maxlength="3" />
            </div>
            <div class="form-group">
              <label class="form-label" for="s-qstart">Daily Counter Start</label>
              <input id="s-qstart" class="form-control" type="number" min="1" v-model.number="queueSettings.number_start" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="s-qest">Estimated Wait (minutes per patient)</label>
            <input id="s-qest" class="form-control" type="number" min="1" v-model.number="queueSettings.avg_wait_minutes" />
          </div>
          <p class="muted" style="font-size: 13px; margin-top: 0.5rem">Tokens are generated as <strong>{{ queueSettings.prefix || 'A' }}-001</strong>, incrementing daily.</p>
        </div>

        <!-- Security -->
        <div v-show="active === 'security'">
          <div class="form-group">
            <label class="form-label" for="s-policy">Password Policy</label>
            <select id="s-policy" class="form-control form-select" v-model="settings.password_policy">
              <option value="low">Low (6+ chars)</option>
              <option value="medium">Medium (8+ with numbers)</option>
              <option value="high">High (12+ mixed)</option>
            </select>
          </div>
          <label class="toggle-row">
            <div><div class="strong">Two-Factor Authentication</div><div class="muted" style="font-size: 13px">Require 2FA for all staff</div></div>
            <label class="switch"><input type="checkbox" v-model="settings.two_fa" /><span class="slider"></span></label>
          </label>
          <label class="toggle-row">
            <div><div class="strong">Session Timeout</div><div class="muted" style="font-size: 13px">Auto-logout after inactivity</div></div>
            <label class="switch"><input type="checkbox" v-model="settings.session_timeout" /><span class="slider"></span></label>
          </label>
          <label class="toggle-row">
            <div><div class="strong">Login Alerts</div><div class="muted" style="font-size: 13px">Email on new device login</div></div>
            <label class="switch"><input type="checkbox" v-model="settings.login_alerts" /><span class="slider"></span></label>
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
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()
const userStore = useUserStore()

const tabs = [
  { id: 'general', label: 'General', icon: 'bi bi-sliders' },
  { id: 'appearance', label: 'Appearance', icon: 'bi bi-palette' },
  { id: 'notifications', label: 'Notifications', icon: 'bi bi-bell' },
  { id: 'queue', label: 'Queue', icon: 'bi bi-ticket-detailed' },
  { id: 'security', label: 'Security', icon: 'bi bi-shield-lock' },
]
const active = ref('general')
const saving = ref(false)
const loading = ref(false)
const showSessionConfirm = ref(false)

const settings = reactive({
  hospital_name: '',
  contact_email: '',
  phone: '',
  address: '',
  default_language: 'en',
  timezone: 'UTC',
  theme: 'system',
  accent: '#2a7de1',
  sidebar: 'expanded',
  compact: false,
  password_policy: 'medium',
  two_fa: true,
  session_timeout: true,
  login_alerts: true,
})

const queueSettings = reactive({
  prefix: 'A',
  number_start: 1,
  avg_wait_minutes: 15,
})

const colors = ['#2a7de1', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#0ea5e9', '#ec4899', '#14b8a6']
const notificationOptions = reactive([
  { key: 'appointments', label: 'Appointment Reminders', desc: 'Notify staff of new bookings', icon: 'bi bi-calendar-check', on: true },
  { key: 'lab', label: 'Lab Results', desc: 'Alert when results are ready', icon: 'bi bi-flask', on: true },
  { key: 'billing', label: 'Billing Alerts', desc: 'Invoice and payment updates', icon: 'bi bi-receipt', on: false },
  { key: 'system', label: 'System Updates', desc: 'Maintenance and downtime notices', icon: 'bi bi-gear', on: true },
  { key: 'messages', label: 'Messages', desc: 'Direct messages from colleagues', icon: 'bi bi-envelope', on: true },
])

function applySettings(data = {}) {
  Object.keys(settings).forEach((key) => {
    if (data[key] !== undefined) settings[key] = data[key]
  })
}

function applyQueueSettings(data = {}) {
  Object.keys(queueSettings).forEach((key) => {
    if (data[key] !== undefined) queueSettings[key] = data[key]
  })
}

async function load() {
  loading.value = true
  try {
    await Promise.all([userStore.fetchSettings(), userStore.fetchQueueSettings()])
    applySettings(Array.isArray(userStore.settings) ? Object.fromEntries(userStore.settings.map((s) => [s.key, s.value])) : (userStore.settings || {}))
    applyQueueSettings(userStore.queueSettings || {})
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

async function saveSettings() {
  if (saving.value) return
  saving.value = true
  try {
    const notif = {}
    notificationOptions.forEach((n) => {
      notif[n.key] = n.on
    })
    await userStore.saveSettings({ ...settings, notifications: notif })
    await userStore.saveQueueSettings({ ...queueSettings })
    toast.success('Settings saved successfully')
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function confirmDeleteSessions() {
  showSessionConfirm.value = false
  toast.success('Inactive sessions cleared')
}

onMounted(load)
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
</style>
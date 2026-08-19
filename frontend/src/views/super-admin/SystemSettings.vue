<template>
  <div class="page">
    <PageHeader title="System Settings" subtitle="Global platform configuration and policies." />

    <div class="card card-pad">
      <div class="tabs">
        <button
          v-for="t in tabs"
          :key="t.id"
          class="tab"
          :class="{ active: active === t.id }"
          type="button"
          @click="active = t.id"
        >
          <i :class="t.icon" aria-hidden="true"></i> {{ t.label }}
        </button>
      </div>

      <div v-show="active === 'general'">
        <div class="form-group">
          <label class="form-label" for="s-name">Platform Name</label>
          <input id="s-name" class="form-control" v-model="settings.platformName" />
        </div>
        <div class="form-group">
          <label class="form-label" for="s-email">Support Email</label>
          <input id="s-email" class="form-control" type="email" v-model="settings.supportEmail" />
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="s-lang">Default Language</label>
            <select id="s-lang" class="form-control form-select" v-model="settings.language"><option>English</option><option>Spanish</option><option>French</option></select>
          </div>
          <div class="form-group">
            <label class="form-label">Maintenance Mode</label>
            <div class="seg">
              <button class="seg-btn" :class="{ active: settings.maintenance === false }" type="button" @click="settings.maintenance = false">Off</button>
              <button class="seg-btn" :class="{ active: settings.maintenance === true }" type="button" @click="settings.maintenance = true">On</button>
            </div>
          </div>
        </div>
      </div>

      <div v-show="active === 'security'">
        <div class="form-group">
          <label class="form-label" for="s-policy">Password Policy</label>
          <select id="s-policy" class="form-control form-select" v-model="settings.policy"><option>Low (6+ chars)</option><option>Medium (8+ with numbers)</option><option>High (12+ mixed)</option></select>
        </div>
        <label class="toggle-row">
          <div><div class="strong">Enforce 2FA for Admins</div><div class="muted toggle-desc">Require two-factor for all admin accounts</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.twoFA" aria-label="Enforce 2FA for Admins" /><span class="slider"></span></label>
        </label>
        <label class="toggle-row">
          <div><div class="strong">Cross-Hospital Isolation</div><div class="muted toggle-desc">Prevent data sharing between hospitals</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.isolation" aria-label="Cross-Hospital Isolation" /><span class="slider"></span></label>
        </label>
        <label class="toggle-row">
          <div><div class="strong">API Access Logging</div><div class="muted toggle-desc">Record all API requests</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.apiLog" aria-label="API Access Logging" /><span class="slider"></span></label>
        </label>
      </div>

      <div v-show="active === 'integrations'">
        <label class="toggle-row" v-for="i in integrations" :key="i.key">
          <div>
            <div class="strong"><i :class="i.icon" style="color:var(--primary);margin-right:0.4rem" aria-hidden="true"></i>{{ i.label }}</div>
            <div class="muted toggle-desc">{{ i.desc }}</div>
          </div>
          <label class="switch"><input type="checkbox" v-model="i.on" :aria-label="i.label" /><span class="slider"></span></label>
        </label>
      </div>

      <hr class="divider" />
      <div class="flex items-center justify-between">
        <span class="muted toggle-desc">Changes apply platform-wide.</span>
        <button class="btn btn-primary" type="button" @click="saveSettings" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Settings
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'

const toast = useToast()

const tabs = [
  { id: 'general', label: 'General', icon: 'bi bi-sliders' },
  { id: 'security', label: 'Security', icon: 'bi bi-shield-lock' },
  { id: 'integrations', label: 'Integrations', icon: 'bi bi-plug' },
]
const active = ref('general')
const saving = ref(false)

const settings = reactive({
  platformName: 'Smart Hospital Platform',
  supportEmail: 'support@smarthospital.com',
  language: 'English',
  policy: 'Medium (8+ with numbers)',
  maintenance: false,
  twoFA: true,
  isolation: true,
  apiLog: false,
})

const integrations = reactive([
  { key: 'sms', label: 'SMS Gateway', desc: 'Send appointment reminders via SMS', icon: 'bi bi-chat-dots', on: true },
  { key: 'email', label: 'Email Service', desc: 'Transactional and alert emails', icon: 'bi bi-envelope', on: true },
  { key: 'payments', label: 'Payment Provider', desc: 'Online invoice payments', icon: 'bi bi-credit-card', on: false },
  { key: 'analytics', label: 'Analytics', desc: 'Third-party usage analytics', icon: 'bi bi-graph-up', on: false },
])

function saveSettings() {
  if (saving.value) return
  saving.value = true
  setTimeout(() => {
    toast.success('System settings saved')
    saving.value = false
  }, 500)
}
</script>

<style scoped>
.seg { display: inline-flex; background: var(--gray-100); border-radius: var(--radius-sm); padding: 4px; gap: 4px; flex-wrap: wrap; }
.seg-btn {
  border: none; background: transparent; padding: 0.45rem 0.9rem; border-radius: 8px;
  font-weight: 600; font-size: 13.5px; color: var(--text-muted); cursor: pointer; transition: all var(--transition);
}
.seg-btn:hover { color: var(--text-strong); }
.seg-btn.active { background: var(--surface); color: var(--primary); box-shadow: var(--shadow-xs); }

.toggle-row {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.85rem 0; border-bottom: 1px solid var(--border);
}
.toggle-row:last-of-type { border-bottom: none; }
.toggle-desc { font-size: 13px; }
</style>

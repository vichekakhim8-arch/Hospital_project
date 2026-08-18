<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">System Settings</h1>
        <p class="page-subtitle">Global platform configuration and policies.</p>
      </div>
    </div>

    <div class="card card-pad">
      <div class="tabs">
        <button
          v-for="t in tabs"
          :key="t.id"
          class="tab"
          :class="{ active: active === t.id }"
          @click="active = t.id"
        >
          <i :class="t.icon"></i> {{ t.label }}
        </button>
      </div>

      <div v-show="active === 'general'">
        <div class="form-group">
          <label class="form-label">Platform Name</label>
          <input class="form-control" :value="settings.platformName" />
        </div>
        <div class="form-group">
          <label class="form-label">Support Email</label>
          <input class="form-control" :value="settings.supportEmail" />
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label">Default Language</label>
            <select class="form-control form-select"><option>English</option><option>Spanish</option><option>French</option></select>
          </div>
          <div class="form-group">
            <label class="form-label">Maintenance Mode</label>
            <div class="seg">
              <button class="seg-btn" :class="{ active: settings.maintenance === false }" @click="settings.maintenance = false">Off</button>
              <button class="seg-btn" :class="{ active: settings.maintenance === true }" @click="settings.maintenance = true">On</button>
            </div>
          </div>
        </div>
      </div>

      <div v-show="active === 'security'">
        <div class="form-group">
          <label class="form-label">Password Policy</label>
          <select class="form-control form-select"><option>Low (6+ chars)</option><option selected>Medium (8+ with numbers)</option><option>High (12+ mixed)</option></select>
        </div>
        <label class="toggle-row">
          <div><div class="strong">Enforce 2FA for Admins</div><div class="muted" style="font-size:0.8rem">Require two-factor for all admin accounts</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.twoFA" /><span class="slider"></span></label>
        </label>
        <label class="toggle-row">
          <div><div class="strong">Cross-Hospital Isolation</div><div class="muted" style="font-size:0.8rem">Prevent data sharing between hospitals</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.isolation" /><span class="slider"></span></label>
        </label>
        <label class="toggle-row">
          <div><div class="strong">API Access Logging</div><div class="muted" style="font-size:0.8rem">Record all API requests</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.apiLog" /><span class="slider"></span></label>
        </label>
      </div>

      <div v-show="active === 'integrations'">
        <label class="toggle-row" v-for="i in integrations" :key="i.key">
          <div>
            <div class="strong"><i :class="i.icon" style="color:var(--primary);margin-right:0.4rem"></i>{{ i.label }}</div>
            <div class="muted" style="font-size:0.8rem">{{ i.desc }}</div>
          </div>
          <label class="switch"><input type="checkbox" v-model="i.on" /><span class="slider"></span></label>
        </label>
      </div>

      <hr class="divider" />
      <div class="flex items-center justify-between">
        <span class="muted" style="font-size:0.82rem">Changes apply platform-wide.</span>
        <button class="btn btn-primary"><i class="bi bi-check2"></i> Save Settings</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const tabs = [
  { id: 'general', label: 'General', icon: 'bi bi-sliders' },
  { id: 'security', label: 'Security', icon: 'bi bi-shield-lock' },
  { id: 'integrations', label: 'Integrations', icon: 'bi bi-plug' },
]
const active = ref('general')

const settings = reactive({
  platformName: 'Smart Hospital Platform',
  supportEmail: 'support@smarthospital.com',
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
</script>

<style scoped>
.seg { display: inline-flex; background: var(--gray-100); border-radius: var(--radius-sm); padding: 4px; gap: 4px; flex-wrap: wrap; }
.seg-btn {
  border: none; background: transparent; padding: 0.5rem 0.9rem; border-radius: 8px;
  font-weight: 600; font-size: 0.85rem; color: var(--text-muted); cursor: pointer; transition: all var(--transition);
}
.seg-btn:hover { color: var(--text-strong); }
.seg-btn.active { background: var(--surface); color: var(--primary); box-shadow: var(--shadow-xs); }

.toggle-row {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.9rem 0; border-bottom: 1px solid var(--border);
}
.toggle-row:last-of-type { border-bottom: none; }
</style>

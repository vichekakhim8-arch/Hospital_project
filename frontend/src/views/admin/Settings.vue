<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Settings</h1>
        <p class="page-subtitle">Configure system preferences and policies.</p>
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

      <!-- General -->
      <div v-show="active === 'general'">
        <div class="form-group">
          <label class="form-label">Hospital Name</label>
          <input class="form-control" :value="settings.hospitalName" />
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label">Contact Email</label>
            <input class="form-control" :value="settings.email" />
          </div>
          <div class="form-group">
            <label class="form-label">Phone</label>
            <input class="form-control" :value="settings.phone" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Address</label>
          <textarea class="form-control" rows="2" :value="settings.address"></textarea>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label">Default Language</label>
            <select class="form-control form-select"><option>English</option><option>Spanish</option><option>French</option></select>
          </div>
          <div class="form-group">
            <label class="form-label">Timezone</label>
            <select class="form-control form-select"><option>(GMT+0) UTC</option><option>(GMT+1) Lagos</option><option>(GMT+5:30) Mumbai</option></select>
          </div>
        </div>
      </div>

      <!-- Appearance -->
      <div v-show="active === 'appearance'">
        <div class="form-group">
          <label class="form-label">Theme Mode</label>
          <div class="seg">
            <button class="seg-btn" :class="{ active: settings.theme === 'light' }" @click="settings.theme = 'light'"><i class="bi bi-sun"></i> Light</button>
            <button class="seg-btn" :class="{ active: settings.theme === 'dark' }" @click="settings.theme = 'dark'"><i class="bi bi-moon"></i> Dark</button>
            <button class="seg-btn" :class="{ active: settings.theme === 'system' }" @click="settings.theme = 'system'"><i class="bi bi-circle-half"></i> System</button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Accent Color</label>
          <div class="swatches">
            <button v-for="c in colors" :key="c" class="swatch" :class="{ active: settings.accent === c }" :style="{ background: c }" @click="settings.accent = c"></button>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Sidebar Default</label>
          <div class="seg">
            <button class="seg-btn" :class="{ active: settings.sidebar === 'expanded' }" @click="settings.sidebar = 'expanded'">Expanded</button>
            <button class="seg-btn" :class="{ active: settings.sidebar === 'collapsed' }" @click="settings.sidebar = 'collapsed'">Collapsed</button>
          </div>
        </div>
        <label class="toggle-row">
          <div><div class="strong">Compact Density</div><div class="muted" style="font-size:0.8rem">Reduce spacing for denser layout</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.compact" /><span class="slider"></span></label>
        </label>
      </div>

      <!-- Notifications -->
      <div v-show="active === 'notifications'">
        <label class="toggle-row" v-for="n in notificationOptions" :key="n.key">
          <div>
            <div class="strong"><i :class="n.icon" style="color:var(--primary);margin-right:0.4rem"></i>{{ n.label }}</div>
            <div class="muted" style="font-size:0.8rem">{{ n.desc }}</div>
          </div>
          <label class="switch"><input type="checkbox" v-model="n.on" /><span class="slider"></span></label>
        </label>
      </div>

      <!-- Security -->
      <div v-show="active === 'security'">
        <div class="form-group">
          <label class="form-label">Password Policy</label>
          <select class="form-control form-select"><option>Low (6+ chars)</option><option selected>Medium (8+ with numbers)</option><option>High (12+ mixed)</option></select>
        </div>
        <label class="toggle-row">
          <div><div class="strong">Two-Factor Authentication</div><div class="muted" style="font-size:0.8rem">Require 2FA for all staff</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.twoFA" /><span class="slider"></span></label>
        </label>
        <label class="toggle-row">
          <div><div class="strong">Session Timeout</div><div class="muted" style="font-size:0.8rem">Auto-logout after inactivity</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.timeout" /><span class="slider"></span></label>
        </label>
        <label class="toggle-row">
          <div><div class="strong">Login Alerts</div><div class="muted" style="font-size:0.8rem">Email on new device login</div></div>
          <label class="switch"><input type="checkbox" v-model="settings.loginAlerts" /><span class="slider"></span></label>
        </label>
        <hr class="divider" />
        <button class="btn btn-danger"><i class="bi bi-trash"></i> Delete All Inactive Sessions</button>
      </div>

      <hr class="divider" />
      <div class="flex items-center justify-between">
        <span class="muted" style="font-size:0.82rem">Changes are saved to your local session.</span>
        <button class="btn btn-primary"><i class="bi bi-check2"></i> Save Settings</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const tabs = [
  { id: 'general', label: 'General', icon: 'bi bi-sliders' },
  { id: 'appearance', label: 'Appearance', icon: 'bi bi-palette' },
  { id: 'notifications', label: 'Notifications', icon: 'bi bi-bell' },
  { id: 'security', label: 'Security', icon: 'bi bi-shield-lock' },
]
const active = ref('general')

const settings = reactive({
  hospitalName: 'Smart Hospital',
  email: 'admin@smarthospital.com',
  phone: '+1 555 0000',
  address: '123 Health Avenue, Medical City',
  theme: 'system',
  accent: '#2a7de1',
  sidebar: 'expanded',
  compact: false,
  twoFA: true,
  timeout: true,
  loginAlerts: true,
})

const colors = ['#2a7de1', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#0ea5e9', '#ec4899', '#14b8a6']
const notificationOptions = reactive([
  { key: 'appointments', label: 'Appointment Reminders', desc: 'Notify staff of new bookings', icon: 'bi bi-calendar-check', on: true },
  { key: 'lab', label: 'Lab Results', desc: 'Alert when results are ready', icon: 'bi bi-flask', on: true },
  { key: 'billing', label: 'Billing Alerts', desc: 'Invoice and payment updates', icon: 'bi bi-receipt', on: false },
  { key: 'system', label: 'System Updates', desc: 'Maintenance and downtime notices', icon: 'bi bi-gear', on: true },
  { key: 'messages', label: 'Messages', desc: 'Direct messages from colleagues', icon: 'bi bi-envelope', on: true },
])
</script>

<style scoped>
.seg { display: inline-flex; background: var(--gray-100); border-radius: var(--radius-sm); padding: 4px; gap: 4px; flex-wrap: wrap; }
.seg-btn {
  border: none; background: transparent; padding: 0.5rem 0.9rem; border-radius: 8px;
  font-weight: 600; font-size: 0.85rem; color: var(--text-muted); cursor: pointer; transition: all var(--transition);
  display: inline-flex; align-items: center; gap: 0.4rem;
}
.seg-btn:hover { color: var(--text-strong); }
.seg-btn.active { background: var(--surface); color: var(--primary); box-shadow: var(--shadow-xs); }

.swatches { display: flex; gap: 0.5rem; flex-wrap: wrap; }
.swatch { width: 34px; height: 34px; border-radius: 50%; border: 2px solid transparent; cursor: pointer; transition: transform var(--transition); }
.swatch:hover { transform: scale(1.1); }
.swatch.active { border-color: var(--text-strong); box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px currentColor; }

.toggle-row {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.9rem 0; border-bottom: 1px solid var(--border);
}
.toggle-row:last-of-type { border-bottom: none; }
</style>

<template>
  <div class="page">
    <PageHeader title="System Settings" subtitle="Global queue configuration and platform policies." />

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

      <div v-show="active === 'queue'">
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="q-prefix">Queue Number Prefix</label>
            <input id="q-prefix" class="form-control" v-model="form.prefix" maxlength="10" placeholder="e.g. Q" />
            <small class="muted">Appears at the start of every queue number (e.g. Q250819-001).</small>
          </div>
          <div class="form-group">
            <label class="form-label" for="q-interval">Appointment Interval (minutes)</label>
            <input id="q-interval" class="form-control" type="number" min="1" max="120" v-model.number="form.interval_minutes" />
            <small class="muted">Estimated minutes between consecutive appointments.</small>
          </div>
        </div>
      </div>

      <div v-show="active === 'general'">
        <label class="toggle-row">
          <div>
            <div class="strong"><i class="bi bi-clock-history" style="color:var(--primary);margin-right:0.4rem" aria-hidden="true"></i>Queue Enabled</div>
            <div class="muted toggle-desc">Patients are issued queue numbers when they check in at the reception</div>
          </div>
          <span class="badge badge-success">Active</span>
        </label>
        <label class="toggle-row">
          <div>
            <div class="strong"><i class="bi bi-person-check" style="color:var(--primary);margin-right:0.4rem" aria-hidden="true"></i>Auto-call Next</div>
            <div class="muted toggle-desc">Front desk calls the next patient in line automatically</div>
          </div>
          <span class="badge badge-success">Active</span>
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
import { ref, reactive, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'

const toast = useToast()
const userStore = useUserStore()

const tabs = [
  { id: 'queue', label: 'Queue', icon: 'bi bi-sort-numeric-down' },
  { id: 'general', label: 'General', icon: 'bi bi-sliders' },
]
const active = ref('queue')
const saving = ref(false)

const form = reactive({
  prefix: 'Q',
  interval_minutes: 15,
})

async function loadSettings() {
  try {
    const settings = await userStore.fetchQueueSettings()
    if (settings && typeof settings === 'object') {
      if (settings.prefix !== undefined && settings.prefix !== null) form.prefix = settings.prefix
      if (settings.interval_minutes !== undefined && settings.interval_minutes !== null) {
        form.interval_minutes = Number(settings.interval_minutes)
      }
    }
  } catch (e) {
    toast.error(e.message)
  }
}

async function saveSettings() {
  if (saving.value) return
  saving.value = true
  try {
    await userStore.saveQueueSettings({
      prefix: form.prefix,
      interval_minutes: Number(form.interval_minutes) || 15,
    })
    toast.success('System settings saved')
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

onMounted(loadSettings)
</script>

<style scoped>
.toggle-row {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.85rem 0; border-bottom: 1px solid var(--border);
}
.toggle-row:last-of-type { border-bottom: none; }
.toggle-desc { font-size: 13px; }
</style>
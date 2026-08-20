<template>
  <div class="page">
    <PageHeader title="Hospital Settings" subtitle="Manage the hospital's identity and configuration.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-pencil" aria-hidden="true"></i> Edit Settings</button>
      </template>
    </PageHeader>

    <div class="grid grid-2">
      <div class="card card-hover card-pad" v-for="group in groups" :key="group.name">
        <div class="flex items-center gap-3 hosp-head">
          <div class="hospital-icon"><i :class="group.icon" aria-hidden="true"></i></div>
          <div class="hosp-title">
            <div class="strong">{{ groupLabel(group.name) }}</div>
            <div class="muted">{{ group.settings.length }} setting{{ group.settings.length === 1 ? '' : 's' }}</div>
          </div>
        </div>
        <div class="hospital-meta">
          <div v-for="s in group.settings" :key="s.key">
            <strong>{{ keyLabel(s.key) }}:</strong>
            <span class="muted">{{ s.value || '—' }}</span>
          </div>
        </div>
        <div class="row-actions mt-3">
          <button class="btn btn-outline btn-sm flex-1" type="button" @click="openForm(group)"><i class="bi bi-pencil" aria-hidden="true"></i> Edit</button>
        </div>
      </div>
      <div v-if="groups.length === 0" class="card">
        <LoadingState />
      </div>
    </div>

    <!-- Edit settings modal -->
    <AppModal v-model="showForm" :title="editingGroup ? `Edit ${groupLabel(editingGroup)}` : 'Edit Settings'">
      <form @submit.prevent="saveSettings" novalidate>
        <div class="form-group" v-for="s in formEntries" :key="s.key">
          <label class="form-label" :for="`s-${s.key}`">{{ keyLabel(s.key) }}</label>
          <input
            :id="`s-${s.key}`"
            class="form-control"
            v-model="s.value"
            :placeholder="keyLabel(s.key)"
          />
        </div>
        <div v-if="formEntries.length === 0" class="muted">No settings available in this group.</div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveSettings" :disabled="saving || formEntries.length === 0">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Changes
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'
import AppModal from '../../components/common/AppModal.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()
const userStore = useUserStore()

const saving = ref(false)
const showForm = ref(false)
const editingGroup = ref(null)
const formEntries = ref([])

const settings = computed(() => userStore.settings)

const groups = computed(() => {
  const map = {}
  settings.value.forEach((s) => {
    const name = s.group || 'general'
    if (!map[name]) map[name] = { name, settings: [] }
    map[name].settings.push(s)
  })
  return Object.values(map)
})

function groupLabel(group) {
  return String(group || '')
    .split(/[-_ ]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function keyLabel(key) {
  return String(key || '')
    .replace(/[_-]/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase())
}

async function loadSettings() {
  try {
    await userStore.fetchSettings()
  } catch (e) {
    toast.error(e.message)
  }
}

function openForm(group) {
  editingGroup.value = group ? group.name : groups.value[0]?.name || null
  const source = group || groups.value[0]
  formEntries.value = source ? source.settings.map((s) => ({ key: s.key, value: s.value ?? '', group: s.group || 'general' })) : []
  showForm.value = true
}

async function saveSettings() {
  if (saving.value) return
  saving.value = true
  try {
    await userStore.saveSettings(
      formEntries.value.map((e) => ({ key: e.key, value: e.value, group: e.group }))
    )
    toast.success('Hospital settings saved')
    showForm.value = false
    loadSettings()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

onMounted(loadSettings)
</script>

<style scoped>
.hosp-head { margin-bottom: 0.85rem; }
.hosp-title { min-width: 0; flex: 1; }
.hospital-icon {
  width: 44px; height: 44px; min-width: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  background: var(--primary); color: #fff; font-size: 1.2rem;
}
.hospital-meta {
  display: flex; flex-direction: column; gap: 0.35rem;
  font-size: 12.5px; color: var(--text-strong);
  padding: 0.4rem 0; border-top: 1px solid var(--border);
}
.hospital-meta i { color: var(--primary); margin-right: 0.35rem; }
.flex-1 { flex: 1; }
</style>
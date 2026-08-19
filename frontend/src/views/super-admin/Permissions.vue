<template>
  <div class="page">
    <PageHeader title="Permissions" subtitle="Global access control matrix for platform roles.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="openReset">
          <i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>
          Reset
        </button>
        <button class="btn btn-primary" type="button" @click="saveChanges" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2-circle" aria-hidden="true"></i>
          Save Changes
        </button>
      </template>
    </PageHeader>

    <div class="card">
      <div class="card-head">
        <div>
          <h3>Access Matrix</h3>
          <span class="sub">Toggle permissions per role</span>
        </div>
        <div class="search-bar" style="max-width:260px">
          <i class="bi bi-search" aria-hidden="true"></i>
          <input class="form-control" type="search" placeholder="Filter permission..." v-model="search" aria-label="Filter permission" />
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th style="position:sticky;left:0;background:var(--surface-2);z-index:2">Module / Permission</th>
              <th v-for="role in roles" :key="role" class="text-center">{{ role }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="group in filteredMatrix" :key="group.module">
              <tr class="group-row">
                <td :colspan="roles.length + 1" class="group-cell">
                  <i class="bi" :class="group.icon" aria-hidden="true"></i> {{ group.module }}
                </td>
              </tr>
              <tr v-for="perm in group.permissions" :key="group.module + perm.key">
                <td class="perm-cell">
                  <div class="cell-user">
                    <i class="bi bi-dot" style="color:var(--primary)" aria-hidden="true"></i>
                    <div>
                      <div class="name" style="font-size:0.85rem">{{ perm.label }}</div>
                      <div class="meta">{{ perm.key }}</div>
                    </div>
                  </div>
                </td>
                <td v-for="role in roles" :key="role" class="text-center">
                  <label class="switch">
                    <input type="checkbox" :checked="matrix[group.module][perm.key][role]" :aria-label="`${perm.label} — ${role}`" @change="toggle(group.module, perm.key, role)" />
                    <span class="slider"></span>
                  </label>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>

    <ConfirmDialog
      v-model="showReset"
      title="Reset permission matrix?"
      message="This will restore all role permissions to their default values. Your current changes will be lost."
      confirm-text="Reset Matrix"
      icon="bi bi-arrow-counterclockwise"
      @confirm="confirmReset"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()

const roles = ['Super Admin', 'Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Auditor']
const search = ref('')
const saving = ref(false)
const showReset = ref(false)

const rawMatrix = [
  { module: 'Platform', icon: 'bi bi-globe', permissions: [
    { key: 'view', label: 'View platform' },
    { key: 'manage', label: 'Manage hospitals' },
  ]},
  { module: 'Users', icon: 'bi bi-people', permissions: [
    { key: 'view', label: 'View users' },
    { key: 'create', label: 'Create user' },
    { key: 'edit', label: 'Edit user' },
    { key: 'delete', label: 'Delete user' },
  ]},
  { module: 'Roles', icon: 'bi bi-shield', permissions: [
    { key: 'view', label: 'View roles' },
    { key: 'create', label: 'Create role' },
    { key: 'assign', label: 'Assign roles' },
  ]},
  { module: 'System', icon: 'bi bi-gear', permissions: [
    { key: 'view', label: 'View settings' },
    { key: 'manage', label: 'Manage system' },
    { key: 'backup', label: 'Backup & restore' },
  ]},
  { module: 'Audit', icon: 'bi bi-clipboard-data', permissions: [
    { key: 'view', label: 'View audit logs' },
    { key: 'export', label: 'Export logs' },
  ]},
  { module: 'Hospital', icon: 'bi bi-hospital', permissions: [
    { key: 'view', label: 'View hospital' },
    { key: 'configure', label: 'Configure hospital' },
  ]},
]

function buildMatrix() {
  rawMatrix.forEach(g => {
    matrix[g.module] = {}
    g.permissions.forEach(p => {
      matrix[g.module][p.key] = {}
      roles.forEach(r => {
        const admin = r === 'Super Admin'
        const auditorOnly = r === 'Auditor' && g.module === 'Audit'
        const map = {
          'Super Admin': true,
          'Administrator': ['Platform', 'Users', 'Roles', 'System', 'Hospital'].includes(g.module),
          'Doctor': false,
          'Nurse': false,
          'Receptionist': false,
          'Auditor': g.module === 'Audit',
        }
        let val = typeof map[r] === 'boolean' ? map[r] : false
        if (p.key === 'view') val = val || auditorOnly || (r === 'Administrator' && g.module !== 'Platform')
        matrix[g.module][p.key][r] = admin ? true : val
      })
    })
  })
}

const matrix = reactive({})
buildMatrix()

const filteredMatrix = computed(() => {
  const q = search.value.toLowerCase()
  if (!q) return rawMatrix
  return rawMatrix
    .map(g => ({
      ...g,
      permissions: g.permissions.filter(p => p.label.toLowerCase().includes(q) || p.key.includes(q) || g.module.toLowerCase().includes(q)),
    }))
    .filter(g => g.permissions.length)
})

const toggle = (module, key, role) => {
  matrix[module][key][role] = !matrix[module][key][role]
}

function saveChanges() {
  if (saving.value) return
  saving.value = true
  setTimeout(() => {
    toast.success('Permissions saved')
    saving.value = false
  }, 500)
}

function openReset() {
  showReset.value = true
}

function confirmReset() {
  for (const module of Object.keys(matrix)) delete matrix[module]
  buildMatrix()
  toast.info('Permission matrix reset to defaults')
  showReset.value = false
}
</script>

<style scoped>
.group-row td { background: var(--surface-2); }
.group-cell {
  font-weight: 700; color: var(--text-strong); font-size: 13px;
  padding: 0.6rem 1.1rem !important;
}
.group-cell i { color: var(--primary); margin-right: 0.4rem; }
.perm-cell { padding-left: 1.6rem !important; }
</style>

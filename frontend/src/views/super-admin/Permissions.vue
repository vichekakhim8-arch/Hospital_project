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

    <LoadingState v-if="loading && !permissions.length" />

    <div v-else class="card">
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
              <th v-for="role in roles" :key="role.id" class="text-center">{{ roleLabel(role.name) }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="group in filteredMatrix" :key="group.group">
              <tr class="group-row">
                <td :colspan="roles.length + 1" class="group-cell">
                  <i class="bi bi-folder2" aria-hidden="true"></i> {{ group.group }}
                </td>
              </tr>
              <tr v-for="perm in group.permissions" :key="perm.id">
                <td class="perm-cell">
                  <div class="cell-user">
                    <i class="bi bi-dot" style="color:var(--primary)" aria-hidden="true"></i>
                    <div>
                      <div class="name" style="font-size:0.85rem">{{ permLabel(perm.name) }}</div>
                      <div class="meta">{{ perm.name }}</div>
                    </div>
                  </div>
                </td>
                <td v-for="role in roles" :key="role.id" class="text-center">
                  <label class="switch">
                    <input type="checkbox" :checked="isGranted(role.id, perm.id)" :aria-label="`${permLabel(perm.name)} — ${roleLabel(role.name)}`" @change="toggle(role.id, perm.id)" />
                    <span class="slider"></span>
                  </label>
                </td>
              </tr>
            </template>
            <tr v-if="filteredMatrix.length === 0">
              <td :colspan="roles.length + 1">
                <EmptyState icon="bi bi-shield-lock" title="No permissions found" message="Try adjusting your search." />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ConfirmDialog
      v-model="showReset"
      title="Reset permission matrix?"
      message="This will restore all role permissions to their server values. Your current changes will be lost."
      confirm-text="Reset Matrix"
      icon="bi bi-arrow-counterclockwise"
      @confirm="confirmReset"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()
const userStore = useUserStore()

const search = ref('')
const saving = ref(false)
const showReset = ref(false)

const roles = computed(() => userStore.roles)
const permissions = computed(() => userStore.permissions)
const loading = computed(() => userStore.loading)

const grants = ref({})

function roleLabel(name) {
  return String(name || '')
    .split(/[-_ ]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function permLabel(name) {
  return String(name || '').replace(/[-_]/g, ' ')
}

function isGranted(roleId, permId) {
  return Boolean(grants.value[roleId]?.[permId])
}

function toggle(roleId, permId) {
  if (!grants.value[roleId]) grants.value[roleId] = {}
  grants.value[roleId][permId] = !grants.value[roleId][permId]
}

function buildGrants() {
  const next = {}
  roles.value.forEach((role) => {
    next[role.id] = {}
    ;(role.permissions || []).forEach((p) => {
      next[role.id][p.id] = true
    })
  })
  grants.value = next
}

async function loadMatrix() {
  try {
    await Promise.all([
      userStore.fetchRoles({ per_page: 100 }),
      userStore.fetchPermissions({ per_page: 500 }),
    ])
    buildGrants()
  } catch (e) {
    toast.error(e.message)
  }
}

const grouped = computed(() => {
  const map = {}
  permissions.value.forEach((p) => {
    const key = p.group || 'General'
    if (!map[key]) map[key] = { group: key, permissions: [] }
    map[key].permissions.push(p)
  })
  return Object.values(map)
})

const filteredMatrix = computed(() => {
  const q = search.value.toLowerCase()
  if (!q) return grouped.value
  return grouped.value
    .map((g) => ({
      ...g,
      permissions: g.permissions.filter(
        (p) => p.name.toLowerCase().includes(q) || String(p.description || '').toLowerCase().includes(q)
      ),
    }))
    .filter((g) => g.permissions.length)
})

async function saveChanges() {
  if (saving.value) return
  saving.value = true
  try {
    for (const role of roles.value) {
      const ids = permissions.value
        .filter((p) => grants.value[role.id]?.[p.id])
        .map((p) => p.id)
      await userStore.editRole(role.id, {
        name: role.name,
        description: role.description || '',
        permission_ids: ids,
      })
    }
    toast.success('Permissions saved')
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

function openReset() {
  showReset.value = true
}

function confirmReset() {
  loadMatrix()
  toast.info('Permission matrix reset to server values')
  showReset.value = false
}

onMounted(loadMatrix)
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
<template>
  <div class="page">
    <PageHeader title="Permissions" subtitle="Role-based access control matrix.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="resetMatrix" :disabled="loading">
          <i class="bi bi-arrow-counterclockwise" aria-hidden="true"></i>
          Reset
        </button>
        <button class="btn btn-primary" type="button" @click="saveChanges" :disabled="saving || loading">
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
        <SearchInput v-model="search" placeholder="Filter permission…" label="Filter permissions" />
      </div>

      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchPermissions" />
      <template v-else-if="roles.length && filteredGroups.length">
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th style="position: sticky; left: 0; background: var(--surface-2); z-index: 2">Module / Permission</th>
                <th v-for="role in roles" :key="role" class="text-center">{{ role }}</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="group in filteredGroups" :key="group.module">
                <tr class="group-row">
                  <td :colspan="roles.length + 1" class="group-cell">
                    <i class="bi" :class="group.icon" aria-hidden="true"></i> {{ group.module }}
                  </td>
                </tr>
                <tr v-for="perm in group.permissions" :key="group.module + perm.key">
                  <td class="perm-cell">
                    <div class="cell-user">
                      <i class="bi bi-dot" style="color: var(--primary)" aria-hidden="true"></i>
                      <div>
                        <div class="name" style="font-size: 13.5px">{{ perm.label }}</div>
                        <div class="meta">{{ perm.key }}</div>
                      </div>
                    </div>
                  </td>
                  <td v-for="role in roles" :key="role" class="text-center">
                    <label class="switch" :aria-label="`${perm.label} — ${role}`">
                      <input type="checkbox" :checked="isEnabled(perm, role)" @change="toggle(perm, role)" />
                      <span class="slider"></span>
                    </label>
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </template>
      <EmptyState
        v-else-if="!roles.length"
        icon="bi bi-shield-lock"
        title="No roles in the matrix"
        message="The permissions endpoint did not return any roles. Once the backend exposes role/permission data it will appear here."
      />
      <EmptyState
        v-else
        icon="bi bi-search"
        title="No permissions match"
        message="Try a different search term."
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getPermissions, updatePermissions } from '../../services/permissionService'

const toast = useToast()

const search = ref('')
const saving = ref(false)
const loading = ref(false)
const error = ref('')

const groups = ref([])
const roles = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

function normalizeRoleName(r) {
  if (typeof r === 'object' && r) return r.name || r.label || r.key || String(r.id ?? '')
  return String(r)
}

const iconFor = (module) => {
  const key = String(module).toLowerCase()
  if (key.includes('dashboard')) return 'bi bi-house'
  if (key.includes('patient')) return 'bi bi-people'
  if (key.includes('appointment')) return 'bi bi-calendar'
  if (key.includes('pharmacy')) return 'bi bi-capsule'
  if (key.includes('laboratory') || key.includes('lab')) return 'bi bi-flask'
  if (key.includes('billing')) return 'bi bi-receipt'
  if (key.includes('setting')) return 'bi bi-gear'
  if (key.includes('report')) return 'bi bi-clipboard-data'
  if (key.includes('user') || key.includes('role')) return 'bi bi-person-badge'
  return 'bi bi-shield-check'
}

async function fetchPermissions() {
  loading.value = true
  error.value = ''
  try {
    const res = await getPermissions()
    const list = toList(res)
    const roleSet = new Set()
    if (Array.isArray(res?.roles)) res.roles.forEach((r) => roleSet.add(normalizeRoleName(r)))
    const moduleMap = new Map()
    list.forEach((p) => {
      const module = p.module || p.group || p.feature || 'Other'
      const key = p.key || p.slug || p.name || String(p.id ?? '')
      const label = p.label || p.name || key
      if (!moduleMap.has(module)) moduleMap.set(module, [])
      const entry = { key, label, roles: new Set() }
      const assigned = p.roles
      if (Array.isArray(assigned)) {
        assigned.forEach((r) => {
          const name = normalizeRoleName(r)
          roleSet.add(name)
          entry.roles.add(name)
        })
      }
      moduleMap.get(module).push(entry)
    })
    groups.value = [...moduleMap.entries()].map(([module, perms]) => ({
      module,
      icon: iconFor(module),
      permissions: perms,
    }))
    roles.value = roleSet.size ? [...roleSet] : []
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchPermissions)

const isEnabled = (perm, role) => perm.roles.has(role)

const toggle = (perm, role) => {
  if (perm.roles.has(role)) perm.roles.delete(role)
  else perm.roles.add(role)
}

function resetMatrix() {
  fetchPermissions()
  toast.info('Permission matrix reset from server')
}

async function saveChanges() {
  if (saving.value) return
  saving.value = true
  try {
    const permissions = []
    groups.value.forEach((g) =>
      g.permissions.forEach((p) => {
        permissions.push({ module: g.module, key: p.key, label: p.label, roles: [...p.roles] })
      })
    )
    await updatePermissions({ permissions })
    toast.success('Permissions saved successfully')
    await fetchPermissions()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const filteredGroups = computed(() => {
  const q = search.value.toLowerCase()
  if (!q) return groups.value
  return groups.value
    .map((g) => ({
      ...g,
      permissions: g.permissions.filter(
        (p) => p.label.toLowerCase().includes(q) || p.key.toLowerCase().includes(q) || g.module.toLowerCase().includes(q)
      ),
    }))
    .filter((g) => g.permissions.length)
})
</script>

<style scoped>
.group-row td {
  background: var(--surface-2);
}

.group-cell {
  font-weight: 600;
  color: var(--text-strong);
  font-size: 13px;
  padding: 0.6rem 1.1rem;
}

.group-cell i {
  color: var(--primary);
  margin-right: 0.4rem;
}

.perm-cell {
  padding-left: 1.6rem;
}
</style>
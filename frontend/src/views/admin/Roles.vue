<template>
  <div class="page">
    <PageHeader title="Roles & Permissions" subtitle="Manage system roles and access levels.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-shield-plus" aria-hidden="true"></i>
          New Role
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-roles-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search roles…" label="Search roles" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <!-- Roles grid -->
    <div class="card view-fade">
      <LoadingState v-if="userStore.loading" text="Loading roles…" :rows="4" />
      <div v-else class="card-pad">
        <div class="list-grid">
          <div class="card card-hover card-pad role-card" v-for="r in filteredRoles" :key="r.id">
            <div class="flex items-center gap-3" style="margin-bottom: 0.75rem">
              <div class="role-icon"><i class="bi bi-shield-lock" aria-hidden="true"></i></div>
              <div class="role-head">
                <div class="role-name">{{ r.name }}</div>
                <div class="muted role-meta">{{ r.users_count ?? 0 }} users</div>
              </div>
              <StatusBadge :status="statusLabel(r.status)" style="margin-left: auto" />
            </div>
            <p class="muted" style="font-size: 13px; margin: 0 0 0.85rem">{{ r.description || 'No description.' }}</p>
            <div class="dept-stats">
              <div class="dept-stat">
                <span class="muted">Permissions</span>
                <strong>{{ r.permissions_count ?? 0 }}</strong>
              </div>
            </div>
            <div class="row-actions mt-3">
              <IconButton icon="bi bi-pencil" label="Edit role" @click="openForm(r)" />
              <IconButton icon="bi bi-trash" label="Delete role" tone="danger" @click="openDelete(r)" />
            </div>
          </div>
        </div>
        <EmptyState v-if="filteredRoles.length === 0" icon="bi bi-shield" title="No roles found" message="Try adjusting your search or create a new role.">
          <button class="btn btn-outline btn-sm" type="button" @click="openForm()">New Role</button>
        </EmptyState>
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Role' : 'New Role'">
      <form @submit.prevent="saveRole" novalidate>
        <div class="form-group">
          <label class="form-label" for="role-name">Role name</label>
          <input id="role-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Lab Technician" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="role-desc">Description</label>
          <textarea id="role-desc" class="form-control" rows="2" v-model="form.description" placeholder="What can this role do?"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="role-status">Status</label>
          <select id="role-status" class="form-control form-select" v-model="form.status">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveRole" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Create Role' }}
        </button>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete role?"
      :message="`This will permanently delete the ${deleteTarget?.name || 'role'} role. Users with this role may lose access. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()
const userStore = useUserStore()

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const search = ref('')

const saving = ref(false)
const showForm = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const form = ref(blankForm())

function blankForm() {
  return { name: '', description: '', status: 'active' }
}

function openForm(r) {
  editing.value = r ? r.id : null
  form.value = r ? { name: r.name || '', description: r.description || '', status: r.status || 'active' } : blankForm()
  errors.value = {}
  showForm.value = true
}

async function saveRole() {
  if (saving.value) return
  if (!form.value.name.trim()) {
    errors.value = { name: 'Role name is required' }
    return
  }
  saving.value = true
  try {
    const payload = { name: form.value.name, description: form.value.description, status: form.value.status }
    if (editing.value) {
      await userStore.editRole(editing.value, payload)
      toast.success('Role updated successfully')
    } else {
      await userStore.addRole(payload)
      toast.success('Role created')
    }
    showForm.value = false
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openDelete(r) {
  deleteTarget.value = r
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await userStore.removeRole(deleteTarget.value.id)
    toast.success(`Role ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
}

const resetFilters = () => {
  search.value = ''
}

const hasActiveFilters = computed(() => Boolean(search.value))

const filteredRoles = computed(() => {
  const q = search.value.toLowerCase()
  if (!q) return userStore.roles
  return userStore.roles.filter((r) => String(r.name).toLowerCase().includes(q) || String(r.description || '').toLowerCase().includes(q))
})

const load = async () => {
  try {
    await userStore.fetchRoles({ per_page: 100 })
  } catch (error) {
    toast.error(error.message)
  }
}

let searchTimer = null
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {}, 300)
})

onMounted(load)

const totalUsers = computed(() => userStore.roles.reduce((sum, r) => sum + (r.users_count || 0), 0))
const activeCount = computed(() => userStore.roles.filter((r) => String(r.status || '').toLowerCase() === 'active').length)

const metricCards = computed(() => [
  { id: 'roles', label: 'Roles', value: userStore.roles.length, icon: 'bi bi-shield-lock', color: 'var(--primary)' },
  { id: 'users', label: 'Assigned Users', value: totalUsers.value, icon: 'bi bi-people', color: 'var(--success)' },
  { id: 'active-roles', label: 'Active Roles', value: activeCount.value, icon: 'bi bi-check2-circle', color: 'var(--warning)' },
])
</script>

<style scoped>
.role-card {
  display: flex;
  flex-direction: column;
}

.role-head {
  flex: 1;
  min-width: 0;
}

.role-icon {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 12px;
  background: var(--primary-soft);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.15rem;
}

.role-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.role-meta {
  font-size: 12.5px;
}

.dept-stats {
  display: grid;
  grid-template-columns: 1fr;
  gap: 0.5rem;
  background: var(--surface-2);
  border-radius: var(--radius-sm);
  padding: 0.65rem;
  text-align: center;
  margin-top: auto;
}

.dept-stat {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.dept-stat span {
  font-size: 11.5px;
}

.dept-stat strong {
  font-size: 15px;
  color: var(--text-strong);
}

.mt-3 {
  margin-top: 0.85rem;
}
</style>
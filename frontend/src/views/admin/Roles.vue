<template>
  <div class="page">
    <PageHeader title="Roles" subtitle="Define roles and the permissions attached to each.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-shield-plus" aria-hidden="true"></i>
          New Role
        </button>
      </template>
    </PageHeader>

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name or permission…" label="Search roles" />
      <select class="form-select" v-model="filterType" aria-label="Filter by role type" @change="currentPage = 1">
        <option value="">All Types</option>
        <option value="system">System</option>
        <option value="custom">Custom</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="roles" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchRoles" />
      <template v-else-if="roles.length">
        <template v-if="view === 'table'">
          <div class="table-wrap">
            <table class="data-table responsive">
              <thead>
                <tr>
                  <th>Role</th>
                  <th class="text-right">Users</th>
                  <th>Type</th>
                  <th>Permissions</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="r in pagedRoles" :key="roleName(r)">
                  <td data-label="Role">
                    <div class="cell-user">
                      <div class="avatar sm" :style="{ background: r.color || 'var(--primary)' }"><i :class="r.icon || 'bi bi-shield-fill-check'" aria-hidden="true"></i></div>
                      <div>
                        <div class="name">{{ roleName(r) }}</div>
                        <div class="meta">{{ roleDesc(r) }}</div>
                      </div>
                    </div>
                  </td>
                  <td data-label="Users" class="text-right">{{ roleUsers(r) }}</td>
                  <td data-label="Type">
                    <span class="badge" :class="isSystem(r) ? 'badge-muted' : 'badge-success'">{{ isSystem(r) ? 'System' : 'Custom' }}</span>
                  </td>
                  <td data-label="Permissions">
                    <div class="tags">
                      <span class="perm-tag" v-for="p in rolePerms(r).slice(0, 4)" :key="p">{{ p }}</span>
                      <span class="perm-tag more" v-if="rolePerms(r).length > 4">+{{ rolePerms(r).length - 4 }} more</span>
                    </div>
                  </td>
                  <td data-label="Actions">
                    <div class="row-actions justify-end">
                      <IconButton icon="bi bi-eye" label="View role" @click="openView(r)" />
                      <IconButton icon="bi bi-pencil" label="Edit role" :disabled="isSystem(r)" @click="openForm(r)" />
                      <IconButton v-if="!isSystem(r)" icon="bi bi-trash" label="Delete role" tone="danger" @click="openDelete(r)" />
                    </div>
                  </td>
                </tr>
                <tr v-if="pagedRoles.length === 0">
                  <td colspan="5">
                    <EmptyState icon="bi bi-shield-lock" title="No roles found" message="Try adjusting your search or filters." />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <div v-else class="card-pad">
          <div class="list-grid">
            <div class="card card-hover card-pad" v-for="r in pagedRoles" :key="roleName(r)">
              <div class="flex items-center gap-3 role-head">
                <div class="role-icon" :style="{ background: r.color || 'var(--primary)' }"><i :class="r.icon || 'bi bi-shield-fill-check'" aria-hidden="true"></i></div>
                <div class="role-id">
                  <div class="role-name">{{ roleName(r) }}</div>
                  <div class="muted role-meta">{{ roleUsers(r) }} users</div>
                </div>
                <span class="badge" :class="isSystem(r) ? 'badge-muted' : 'badge-success'" style="margin-left: auto">{{ isSystem(r) ? 'System' : 'Custom' }}</span>
              </div>

              <p class="muted role-desc">{{ roleDesc(r) }}</p>

              <div class="role-perms-label">Permissions</div>
              <div class="tags">
                <span class="perm-tag" v-for="p in rolePerms(r).slice(0, 6)" :key="p">{{ p }}</span>
                <span class="perm-tag more" v-if="rolePerms(r).length > 6">+{{ rolePerms(r).length - 6 }} more</span>
              </div>

              <div class="row-actions mt-3">
                <IconButton icon="bi bi-eye" label="View role" @click="openView(r)" />
                <IconButton icon="bi bi-pencil" label="Edit role" :disabled="isSystem(r)" @click="openForm(r)" />
                <IconButton v-if="!isSystem(r)" icon="bi bi-trash" label="Delete role" tone="danger" @click="openDelete(r)" />
              </div>
            </div>
          </div>
          <EmptyState v-if="pagedRoles.length === 0" icon="bi bi-shield-lock" title="No roles found" message="Try adjusting your search or filters." />
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} roles</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </template>

      <EmptyState v-else icon="bi bi-shield-lock" title="No roles yet" message="Create your first role to get started.">
        <button class="btn btn-outline btn-sm" type="button" @click="openForm()">New Role</button>
      </EmptyState>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Role' : 'New Role'">
      <form @submit.prevent="saveRole" novalidate>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="form-group">
          <label class="form-label" for="role-name">Role name</label>
          <input id="role-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Billing Officer" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="role-desc">Description</label>
          <textarea id="role-desc" class="form-control" rows="3" v-model="form.description" placeholder="What this role is allowed to do…"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Permissions</label>
          <div v-if="permissions.length" class="perm-checkboxes">
            <label v-for="p in permissions" :key="permKey(p)" class="checkbox-row">
              <input type="checkbox" :value="permName(p)" v-model="form.permissions" />
              <span>{{ permName(p) }}</span>
            </label>
          </div>
          <p v-else class="muted" style="font-size: 13px">No permissions available yet.</p>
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

    <!-- View modal -->
    <AppModal v-model="showView" :title="viewing ? roleName(viewing) : 'Role'">
      <div v-if="viewing">
        <div class="flex items-center gap-3" style="margin-bottom: 1rem">
          <div class="role-icon" :style="{ background: viewing.color || 'var(--primary)' }"><i :class="viewing.icon || 'bi bi-shield-fill-check'" aria-hidden="true"></i></div>
          <div>
            <div class="strong" style="font-size: 16px">{{ roleName(viewing) }}</div>
            <div class="muted" style="font-size: 13px">{{ roleUsers(viewing) }} users</div>
          </div>
          <span class="badge" :class="isSystem(viewing) ? 'badge-muted' : 'badge-success'" style="margin-left: auto">{{ isSystem(viewing) ? 'System' : 'Custom' }}</span>
        </div>
        <p class="muted" style="font-size: 13.5px; margin: 0 0 0.9rem">{{ roleDesc(viewing) }}</p>
        <div class="role-perms-label">Permissions</div>
        <div class="tags">
          <span class="perm-tag" v-for="p in rolePerms(viewing)" :key="p">{{ p }}</span>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete role?"
      :message="`This will permanently delete the role ${deleteTarget ? roleName(deleteTarget) : ''} and detach it from ${deleteTarget ? roleUsers(deleteTarget) : 0} user(s).`"
      confirm-text="Delete"
      :loading="saving"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import IconButton from '../../components/common/IconButton.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getRoles, createRole, updateRole, deleteRole } from '../../services/roleService'
import { getPermissions } from '../../services/permissionService'
import { mapServerErrors } from '../../utils/validators.js'
import { toNumber } from '../../utils/formatters.js'

const toast = useToast()

const view = ref('table')
const search = ref('')
const filterType = ref('')

const currentPage = ref(1)
const perPage = 8

const loading = ref(false)
const error = ref('')
const roles = ref([])
const permissions = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchRoles() {
  loading.value = true
  error.value = ''
  try {
    roles.value = toList(await getRoles())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  loadPermissions()
}

async function loadPermissions() {
  try {
    permissions.value = toList(await getPermissions())
  } catch {
    permissions.value = []
  }
}

onMounted(fetchRoles)

const roleName = (r) => r.name || '–'
const roleDesc = (r) => r.description || ''
const roleUsers = (r) => toNumber(r.users_count ?? r.users ?? r.user_count)
const isSystem = (r) => Boolean(r.system ?? r.is_system ?? r.isSystem)

const permName = (p) => (typeof p === 'object' && p ? p.name || p.key || '' : String(p))
const permKey = (p) => (typeof p === 'object' && p ? p.id ?? p.name ?? p.key : p)

const rolePerms = (r) => {
  const source = Array.isArray(r.permissions)
    ? r.permissions
    : Array.isArray(r.permission_names)
      ? r.permission_names
      : []
  return source.map(permName).filter(Boolean)
}

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const form = ref(blankForm())

function blankForm() {
  return { name: '', description: '', permissions: [] }
}

function openForm(r) {
  editing.value = r ? r.id ?? r.name : null
  form.value = r
    ? { name: roleName(r), description: roleDesc(r), permissions: rolePerms(r) }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name || !form.value.name.trim()) errs.name = 'Role name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveRole() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    const payload = {
      name: form.value.name,
      description: form.value.description,
      permissions: form.value.permissions,
    }
    if (editing.value) {
      await updateRole(editing.value, payload)
      toast.success('Role updated successfully')
    } else {
      await createRole(payload)
      toast.success('Role created successfully')
    }
    saving.value = false
    showForm.value = false
    await fetchRoles()
  } catch (e) {
    saving.value = false
    if (e.status === 422 && e.errors) errors.value = mapServerErrors(e.errors)
    else errors.value = { form: e.message }
  }
}

function openView(r) {
  viewing.value = r
  showView.value = true
}

function openDelete(r) {
  deleteTarget.value = r
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  if (saving.value) return
  saving.value = true
  try {
    await deleteRole(deleteTarget.value.id ?? deleteTarget.value.name)
    toast.success(`Role ${roleName(deleteTarget.value)} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchRoles()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const resetFilters = () => {
  search.value = ''
  filterType.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterType.value))

const filtered = computed(() =>
  roles.value.filter((r) => {
    const q = search.value.toLowerCase()
    const matchSearch =
      !q ||
      roleName(r).toLowerCase().includes(q) ||
      roleDesc(r).toLowerCase().includes(q) ||
      rolePerms(r).some((p) => p.toLowerCase().includes(q))
    const matchType = !filterType.value || (filterType.value === 'system' ? isSystem(r) : !isSystem(r))
    return matchSearch && matchType
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (filtered.value.length === 0 ? 0 : (currentPage.value - 1) * perPage + 1))
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedRoles = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))
</script>

<style scoped>
.role-head {
  margin-bottom: 0.9rem;
}

.role-id {
  min-width: 0;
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

.role-desc {
  font-size: 13px;
  margin: 0 0 0.85rem;
}

.role-perms-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
  margin-bottom: 0.4rem;
}

.role-icon {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.15rem;
  box-shadow: var(--shadow-sm);
}

.tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.perm-tag {
  font-size: 11.5px;
  font-weight: 600;
  padding: 2px 9px;
  border-radius: 50px;
  background: var(--primary-soft);
  color: var(--primary-dark);
}

.perm-tag.more {
  background: var(--gray-100);
  color: var(--text-muted);
}

.perm-checkboxes {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  max-height: 220px;
  overflow-y: auto;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.75rem;
}

.checkbox-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 13.5px;
  color: var(--text-secondary);
  cursor: pointer;
}

.form-error {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--danger-soft);
  color: var(--danger);
  border-radius: var(--radius-sm);
  padding: 0.6rem 0.8rem;
  font-size: 13px;
  margin-bottom: 0.9rem;
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
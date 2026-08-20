<template>
  <div class="page">
    <PageHeader title="Roles" subtitle="Platform roles and their permission sets.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-shield-plus" aria-hidden="true"></i> New Role</button>
      </template>
    </PageHeader>

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name or permission…" label="Search roles" @update:model-value="currentPage = 1" />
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
      <LoadingState v-if="userStore.loading && !roles.length" />
      <template v-else-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Role</th>
                <th>Type</th>
                <th>Permissions</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in pagedRoles" :key="r.id">
                <td data-label="Role">
                  <div class="cell-user">
                    <div class="avatar sm" :style="{ background: roleColor(r.name) }"><i :class="roleIcon(r.name)" aria-hidden="true"></i></div>
                    <div>
                      <div class="name">{{ roleLabel(r.name) }}</div>
                      <div class="meta">{{ r.description }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Type">
                  <span class="badge" :class="isSystem(r.name) ? 'badge-muted' : 'badge-success'">{{ isSystem(r.name) ? 'System' : 'Custom' }}</span>
                </td>
                <td data-label="Permissions">
                  <div class="tags">
                    <span class="perm-tag" v-for="p in permissionNames(r).slice(0, 4)" :key="p">{{ p }}</span>
                    <span class="perm-tag more" v-if="permissionNames(r).length > 4">+{{ permissionNames(r).length - 4 }} more</span>
                  </div>
                </td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View role" @click="openView(r)" />
                    <IconButton icon="bi bi-pencil" label="Edit role" :disabled="isSystem(r.name)" @click="openEdit(r)" />
                    <IconButton icon="bi bi-trash" label="Delete role" tone="danger" :disabled="isSystem(r.name)" @click="openDelete(r)" />
                  </div>
                </td>
              </tr>
              <tr v-if="pagedRoles.length === 0">
                <td colspan="4">
                  <EmptyState icon="bi bi-shield-lock" title="No roles found" message="Try adjusting your search or filters." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <div v-else class="card-pad">
        <div class="list-grid">
          <div class="card card-hover card-pad" v-for="r in pagedRoles" :key="r.id">
            <div class="flex items-center gap-3 role-head">
              <div class="role-icon" :style="{ background: roleColor(r.name) }"><i :class="roleIcon(r.name)" aria-hidden="true"></i></div>
              <div class="role-title">
                <div class="strong">{{ roleLabel(r.name) }}</div>
                <div class="muted">{{ permissionNames(r).length }} permissions</div>
              </div>
              <span class="badge" :class="isSystem(r.name) ? 'badge-muted' : 'badge-success'">{{ isSystem(r.name) ? 'System' : 'Custom' }}</span>
            </div>

            <p class="muted role-desc">{{ r.description }}</p>

            <div class="perm-label">Permissions</div>
            <div class="tags">
              <span class="perm-tag" v-for="p in permissionNames(r).slice(0, 6)" :key="p">{{ p }}</span>
              <span class="perm-tag more" v-if="permissionNames(r).length > 6">+{{ permissionNames(r).length - 6 }} more</span>
            </div>

            <div class="row-actions mt-3">
              <button class="btn btn-ghost btn-sm flex-1" type="button" @click="openView(r)"><i class="bi bi-eye" aria-hidden="true"></i> View</button>
              <button class="btn btn-outline btn-sm flex-1" type="button" :disabled="isSystem(r.name)" @click="openEdit(r)"><i class="bi bi-pencil" aria-hidden="true"></i> Edit</button>
              <button class="btn btn-ghost btn-sm flex-1" type="button" :disabled="isSystem(r.name)" @click="openDelete(r)"><i class="bi bi-trash" aria-hidden="true"></i> Delete</button>
            </div>
          </div>
        </div>
        <EmptyState v-if="pagedRoles.length === 0" icon="bi bi-shield-lock" title="No roles found" message="Try adjusting your search or filters." />
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} roles</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <!-- New / Edit role modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Role' : 'New Role'">
      <form @submit.prevent="saveRole" novalidate>
        <div class="form-group">
          <label class="form-label" for="r-name">Role name</label>
          <input id="r-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. platform-auditor" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-desc">Description</label>
          <textarea id="r-desc" class="form-control" v-model="form.description" rows="2" placeholder="What this role can do"></textarea>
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

    <!-- View role modal -->
    <AppModal v-model="showView" :title="viewing ? roleLabel(viewing.name) : 'Role'">
      <div v-if="viewing" class="role-view">
        <div class="flex items-center gap-3">
          <div class="role-icon" :style="{ background: roleColor(viewing.name) }"><i :class="roleIcon(viewing.name)" aria-hidden="true"></i></div>
          <div>
            <div class="strong" style="font-size:16px">{{ roleLabel(viewing.name) }}</div>
            <div class="muted">{{ permissionNames(viewing).length }} permissions</div>
          </div>
        </div>
        <p class="muted">{{ viewing.description }}</p>
        <div class="divider"></div>
        <div class="perm-label">Permissions</div>
        <div class="tags">
          <span class="perm-tag" v-for="p in permissionNames(viewing)" :key="p">{{ p }}</span>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete role?"
      :message="`This will permanently delete the ${deleteTarget ? roleLabel(deleteTarget.name) : ''} role. This action cannot be undone.`"
      confirm-text="Delete"
      :loading="saving"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'
import AppModal from '../../components/common/AppModal.vue'
import IconButton from '../../components/common/IconButton.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()
const userStore = useUserStore()

const SYSTEM_ROLES = ['super-admin', 'admin', 'doctor', 'nurse', 'pharmacy', 'receptionist', 'lab-technician', 'patient']

const view = ref('table')
const search = ref('')
const filterType = ref('')

const currentPage = ref(1)
const perPage = 8

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const roles = computed(() => userStore.roles)

function isSystem(name) {
  return SYSTEM_ROLES.includes(String(name || '').toLowerCase())
}

function roleLabel(name) {
  return String(name || '')
    .split(/[-_ ]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function roleIcon(name) {
  return {
    'super-admin': 'bi bi-shield-fill-check',
    'admin': 'bi bi-person-badge',
    'doctor': 'bi bi-heart-pulse',
    'nurse': 'bi bi-band-aid',
    'pharmacy': 'bi bi-capsule',
    'receptionist': 'bi bi-reception-3',
    'lab-technician': 'bi bi-eyedropper',
    'patient': 'bi bi-person-heart',
  }[String(name).toLowerCase()] || 'bi bi-shield'
}

function roleColor(name) {
  return {
    'super-admin': 'var(--purple)',
    'admin': 'var(--primary)',
    'doctor': 'var(--info)',
    'nurse': 'var(--success)',
    'pharmacy': 'var(--warning)',
    'receptionist': 'var(--danger)',
    'lab-technician': 'var(--gray-500)',
    'patient': 'var(--teal)',
  }[String(name).toLowerCase()] || 'var(--primary)'
}

function permissionNames(role) {
  return (role?.permissions || []).map((p) => String(p?.name || '').replace(/[-_]/g, ' '))
}

const form = ref(blankForm())

function blankForm() {
  return { name: '', description: '' }
}

async function loadRoles() {
  try {
    await userStore.fetchRoles({ per_page: 100 })
  } catch (e) {
    toast.error(e.message)
  }
}

function openForm() {
  editing.value = null
  form.value = blankForm()
  errors.value = {}
  showForm.value = true
}

function openEdit(r) {
  editing.value = r.id
  form.value = { name: r.name, description: r.description || '' }
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Role name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveRole() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = { name: form.value.name.trim(), description: form.value.description.trim() }
    if (editing.value) {
      await userStore.editRole(editing.value, payload)
      toast.success('Role updated successfully')
    } else {
      await userStore.addRole(payload)
      toast.success('Role created successfully')
    }
    showForm.value = false
    loadRoles()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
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
  if (saving.value) return
  saving.value = true
  try {
    await userStore.removeRole(deleteTarget.value.id)
    toast.success('Role deleted successfully')
    showDelete.value = false
    deleteTarget.value = null
    loadRoles()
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
      r.name.toLowerCase().includes(q) ||
      String(r.description || '').toLowerCase().includes(q) ||
      (r.permissions || []).some((p) => String(p.name).toLowerCase().includes(q))
    const matchType = !filterType.value || (filterType.value === 'system' ? isSystem(r.name) : !isSystem(r.name))
    return matchSearch && matchType
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (filtered.value.length === 0 ? 0 : (currentPage.value - 1) * perPage + 1))
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedRoles = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

onMounted(loadRoles)
</script>

<style scoped>
.role-head { margin-bottom: 0.85rem; }
.role-title { min-width: 0; flex: 1; }
.role-icon {
  width: 44px; height: 44px; min-width: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.2rem;
}
.role-desc { font-size: 13px; margin: 0 0 0.85rem; line-height: 1.5; }
.perm-label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); margin-bottom: 0.4rem; font-weight: 600; }
.tags { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.perm-tag {
  font-size: 11.5px; font-weight: 600; padding: 2px 9px; border-radius: 50px;
  background: var(--primary-soft); color: var(--primary);
}
.perm-tag.more { background: var(--gray-100); color: var(--text-muted); }
.flex-1 { flex: 1; }

.role-view p { font-size: 13.5px; line-height: 1.55; }

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
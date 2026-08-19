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
              <tr v-for="r in pagedRoles" :key="r.name">
                <td data-label="Role">
                  <div class="cell-user">
                    <div class="avatar sm" :style="{ background: r.color }"><i :class="r.icon" aria-hidden="true"></i></div>
                    <div>
                      <div class="name">{{ r.name }}</div>
                      <div class="meta">{{ r.description }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Users" class="text-right">{{ r.users }}</td>
                <td data-label="Type">
                  <span class="badge" :class="r.system ? 'badge-muted' : 'badge-success'">{{ r.system ? 'System' : 'Custom' }}</span>
                </td>
                <td data-label="Permissions">
                  <div class="tags">
                    <span class="perm-tag" v-for="p in r.permissions.slice(0, 4)" :key="p">{{ p }}</span>
                    <span class="perm-tag more" v-if="r.permissions.length > 4">+{{ r.permissions.length - 4 }} more</span>
                  </div>
                </td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View role" @click="openView(r)" />
                    <IconButton icon="bi bi-pencil" label="Edit role" :disabled="r.system" @click="openForm(r)" />
                    <IconButton v-if="!r.system" icon="bi bi-trash" label="Delete role" tone="danger" @click="openDelete(r)" />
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
          <div class="card card-hover card-pad" v-for="r in pagedRoles" :key="r.name">
            <div class="flex items-center gap-3 role-head">
              <div class="role-icon" :style="{ background: r.color }"><i :class="r.icon" aria-hidden="true"></i></div>
              <div class="role-id">
                <div class="role-name">{{ r.name }}</div>
                <div class="muted role-meta">{{ r.users }} users</div>
              </div>
              <span class="badge" :class="r.system ? 'badge-muted' : 'badge-success'" style="margin-left: auto">{{ r.system ? 'System' : 'Custom' }}</span>
            </div>

            <p class="muted role-desc">{{ r.description }}</p>

            <div class="role-perms-label">Permissions</div>
            <div class="tags">
              <span class="perm-tag" v-for="p in r.permissions.slice(0, 6)" :key="p">{{ p }}</span>
              <span class="perm-tag more" v-if="r.permissions.length > 6">+{{ r.permissions.length - 6 }} more</span>
            </div>

            <div class="row-actions mt-3">
              <IconButton icon="bi bi-eye" label="View role" @click="openView(r)" />
              <IconButton icon="bi bi-pencil" label="Edit role" :disabled="r.system" @click="openForm(r)" />
              <IconButton v-if="!r.system" icon="bi bi-trash" label="Delete role" tone="danger" @click="openDelete(r)" />
            </div>
          </div>
        </div>
        <EmptyState v-if="pagedRoles.length === 0" icon="bi bi-shield-lock" title="No roles found" message="Try adjusting your search or filters." />
      </div>

      <div class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} roles</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Role' : 'New Role'">
      <form @submit.prevent="saveRole" novalidate>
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
          <label class="form-label" for="role-users">Users assigned</label>
          <input id="role-users" class="form-control" type="number" min="0" v-model.number="form.users" />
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
    <AppModal v-model="showView" :title="viewing ? viewing.name : 'Role'">
      <div v-if="viewing">
        <div class="flex items-center gap-3" style="margin-bottom: 1rem">
          <div class="role-icon" :style="{ background: viewing.color }"><i :class="viewing.icon" aria-hidden="true"></i></div>
          <div>
            <div class="strong" style="font-size: 16px">{{ viewing.name }}</div>
            <div class="muted" style="font-size: 13px">{{ viewing.users }} users</div>
          </div>
          <span class="badge" :class="viewing.system ? 'badge-muted' : 'badge-success'" style="margin-left: auto">{{ viewing.system ? 'System' : 'Custom' }}</span>
        </div>
        <p class="muted" style="font-size: 13.5px; margin: 0 0 0.9rem">{{ viewing.description }}</p>
        <div class="role-perms-label">Permissions</div>
        <div class="tags">
          <span class="perm-tag" v-for="p in viewing.permissions" :key="p">{{ p }}</span>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete role?"
      :message="`This will permanently delete the role ${deleteTarget?.name || ''} and detach it from ${deleteTarget?.users || 0} user(s).`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import IconButton from '../../components/common/IconButton.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()

const iconPalette = ['bi bi-shield-fill-check', 'bi bi-person-badge', 'bi bi-heart-pulse', 'bi bi-reception-3', 'bi bi-flask', 'bi bi-cash-coin', 'bi bi-clipboard-data', 'bi bi-people']

const view = ref('table')
const search = ref('')
const filterType = ref('')

const currentPage = ref(1)
const perPage = 8

const roles = ref([
  { name: 'Administrator', users: 4, system: true, color: 'var(--purple)', icon: 'bi bi-shield-fill-check',
    description: 'Full access to all modules, settings and user management.',
    permissions: ['dashboard', 'patients', 'doctors', 'departments', 'users', 'roles', 'permissions', 'settings', 'billing', 'reports'] },
  { name: 'Doctor', users: 48, system: true, color: 'var(--primary)', icon: 'bi bi-person-badge',
    description: 'Manages patients, records, prescriptions and appointments.',
    permissions: ['dashboard', 'patients', 'appointments', 'records', 'prescriptions', 'lab'] },
  { name: 'Nurse', users: 86, system: true, color: 'var(--info)', icon: 'bi bi-heart-pulse',
    description: 'Vitals, patient care and medication administration.',
    permissions: ['dashboard', 'patients', 'vitals', 'medication'] },
  { name: 'Receptionist', users: 12, system: true, color: 'var(--success)', icon: 'bi bi-reception-3',
    description: 'Appointment scheduling, registration and queue.',
    permissions: ['dashboard', 'patients', 'appointments', 'queue'] },
  { name: 'Lab Technician', users: 9, system: true, color: 'var(--warning)', icon: 'bi bi-flask',
    description: 'Manages lab requests, tests and results.',
    permissions: ['dashboard', 'lab', 'results', 'patients'] },
  { name: 'Billing Officer', users: 6, system: false, color: 'var(--danger)', icon: 'bi bi-cash-coin',
    description: 'Invoices, payments and financial reports.',
    permissions: ['dashboard', 'billing', 'reports', 'insurance'] },
])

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
  return { name: '', description: '', users: 0 }
}

function openForm(r) {
  editing.value = r ? r.name : null
  form.value = r ? { name: r.name, description: r.description, users: r.users } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Role name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function saveRole() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const r = roles.value.find((x) => x.name === editing.value)
      if (r) {
        r.name = form.value.name
        r.description = form.value.description
        r.users = form.value.users
      }
      toast.success('Role updated successfully')
    } else {
      const slot = roles.value.length % iconPalette.length
      roles.value.push({
        name: form.value.name,
        users: form.value.users,
        system: false,
        color: 'var(--purple)',
        icon: iconPalette[slot],
        description: form.value.description || 'Custom role.',
        permissions: ['dashboard'],
      })
      toast.success('Role created successfully')
    }
    saving.value = false
    showForm.value = false
  }, 400)
}

function openView(r) {
  viewing.value = r
  showView.value = true
}

function openDelete(r) {
  deleteTarget.value = r
  showDelete.value = true
}

function confirmDelete() {
  roles.value = roles.value.filter((x) => x.name !== deleteTarget.value.name)
  toast.success(`Role ${deleteTarget.value.name} deleted`)
  showDelete.value = false
  deleteTarget.value = null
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
      r.description.toLowerCase().includes(q) ||
      r.permissions.some((p) => p.toLowerCase().includes(q))
    const matchType = !filterType.value || (filterType.value === 'system' ? r.system : !r.system)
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

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>

<template>
  <div class="page">
    <PageHeader :title="title" :subtitle="subtitle">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-person-plus" aria-hidden="true"></i>
          Add User
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" :storage-key="`${scope}-users-card-order`" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name or email…" label="Search users" />
      <select class="form-select" v-model="filterRole" aria-label="Filter by role" @change="currentPage = 1">
        <option value="">All Roles</option>
        <option v-for="r in roleOptions" :key="r.value" :value="r.value">{{ r.label }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" :storage-key="`${scope}-users`" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState
        v-else-if="error"
        :message="error"
        title="Unable to load users"
        @retry="fetchUsers"
      />
      <template v-else-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Created</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in pagedUsers" :key="u.id">
                <td data-label="User">
                  <div class="cell-user">
                    <div class="avatar sm">{{ initials(u.name) }}</div>
                    <div>
                      <div class="name">{{ u.name }}</div>
                      <div class="meta">#{{ u.id }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Email"><span class="muted">{{ u.email }}</span></td>
                <td data-label="Role"><span class="badge" :class="roleClass(u.role)">{{ roleLabel(u.role) }}</span></td>
                <td data-label="Created"><span class="muted">{{ formatDate(u.created_at) }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                    <IconButton icon="bi bi-key" label="Reset password" @click="openPassword(u)" />
                    <IconButton
                      v-if="!isSelf(u)"
                      icon="bi bi-person-x"
                      label="Delete user"
                      tone="danger"
                      @click="openDelete(u)"
                    />
                  </div>
                </td>
              </tr>
              <tr v-if="pagedUsers.length === 0">
                <td colspan="5">
                  <EmptyState icon="bi bi-people" title="No users found" message="Try adjusting your search or filters.">
                    <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <div v-else class="card-pad">
        <div class="list-grid">
          <DataCard
            v-for="u in pagedUsers"
            :key="u.id"
            :avatar="initials(u.name)"
            :title="u.name"
            :subtitle="u.email"
            :id-tag="`User #${u.id}`"
            :status="roleLabel(u.role)"
          >
            <div class="entity-meta"><i class="bi bi-shield-lock" aria-hidden="true"></i><span>Role</span><span class="badge" :class="roleClass(u.role)">{{ roleLabel(u.role) }}</span></div>
            <div class="entity-meta"><i class="bi bi-calendar3" aria-hidden="true"></i><span>Created</span><strong>{{ formatDate(u.created_at) }}</strong></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                <IconButton icon="bi bi-key" label="Reset password" @click="openPassword(u)" />
                <IconButton v-if="!isSelf(u)" icon="bi bi-person-x" label="Delete user" tone="danger" @click="openDelete(u)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="pagedUsers.length === 0" icon="bi bi-people" title="No users found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} users</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit User' : 'Add User'">
      <form @submit.prevent="saveUser" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="u-name">Full name</label>
            <input
              id="u-name"
              class="form-control"
              :class="{ 'is-invalid': errors.name }"
              v-model="form.name"
              placeholder="e.g. John Doe"
            />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="u-email">Email</label>
            <input
              id="u-email"
              class="form-control"
              :class="{ 'is-invalid': errors.email }"
              type="email"
              v-model="form.email"
              placeholder="e.g. john.doe@hospital.com"
            />
            <div v-if="errors.email" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}</div>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="u-role">Role</label>
            <select id="u-role" class="form-control form-select" :class="{ 'is-invalid': errors.role }" v-model="form.role">
              <option v-for="r in assignableRoles" :key="r.value" :value="r.value">{{ r.label }}</option>
            </select>
            <div v-if="errors.role" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.role }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="u-password">{{ editing ? 'New password (optional)' : 'Password' }}</label>
            <input
              id="u-password"
              class="form-control"
              :class="{ 'is-invalid': errors.password }"
              type="password"
              v-model="form.password"
              autocomplete="new-password"
              :placeholder="editing ? 'Leave blank to keep current' : 'Minimum 6 characters'"
            />
            <div v-if="errors.password" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.password }}</div>
          </div>
        </div>
        <span v-if="errors.form" class="invalid-feedback" role="alert"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</span>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveUser" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add User' }}
        </button>
      </template>
    </AppModal>

    <!-- Reset password modal -->
    <AppModal v-model="showPassword" title="Reset password" size="sm">
      <form @submit.prevent="savePassword" novalidate>
        <p class="muted" style="margin-top: 0">Set a new password for {{ passwordTarget?.name || 'this user' }}.</p>
        <div class="form-group">
          <label class="form-label" for="u-new-password">New password</label>
          <input
            id="u-new-password"
            class="form-control"
            :class="{ 'is-invalid': passwordErrors.password }"
            type="password"
            v-model="passwordForm.password"
            autocomplete="new-password"
            placeholder="Minimum 6 characters"
          />
          <div v-if="passwordErrors.password" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ passwordErrors.password }}</div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showPassword = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="savePassword" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-key" aria-hidden="true"></i>
          Reset password
        </button>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete user?"
      :message="`This will permanently delete ${deleteTarget?.name || 'this user'} and remove all access. This action cannot be undone.`"
      confirm-text="Delete"
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import {
  getUsers,
  createUser,
  updateUser,
  deleteUser,
} from '../../services/userService'
import { USER_ROLES, SUPER_ADMIN_ROLES, ROLE_LABELS } from '../../utils/constants'
import { mapServerErrors } from '../../utils/validators'
import { formatDate } from '../../utils/formatters'
import PageHeader from '../common/PageHeader.vue'
import DraggableStatGrid from '../common/DraggableStatGrid.vue'
import SearchInput from '../common/SearchInput.vue'
import IconButton from '../common/IconButton.vue'
import EmptyState from '../common/EmptyState.vue'
import LoadingState from '../common/LoadingState.vue'
import ErrorState from '../common/ErrorState.vue'
import AppPagination from '../common/AppPagination.vue'
import AppModal from '../common/AppModal.vue'
import ConfirmDialog from '../common/ConfirmDialog.vue'
import ViewToggle from '../common/ViewToggle.vue'
import DataCard from '../common/DataCard.vue'

const props = defineProps({
  scope: { type: String, default: 'admin' }, // 'admin' | 'super-admin'
})

const isSuper = computed(() => props.scope === 'super-admin')

const toast = useToast()
const auth = useAuthStore()

const title = computed(() => (isSuper.value ? 'Users' : 'Users'))
const subtitle = computed(() => (isSuper.value ? 'Full platform user management.' : 'System accounts and access control.'))

/* Roles assignable by this scope (mirrors the backend UserController). */
const assignableRoles = computed(() => {
  const base = [...USER_ROLES]
  return isSuper.value ? base.concat(SUPER_ADMIN_ROLES.map((r) => ({ value: r, label: 'Super Admin' }))) : base
})
const roleOptions = computed(() => assignableRoles.value)

const search = ref('')
const filterRole = ref('')
const currentPage = ref(1)
const perPage = 7
const view = ref('table')

const saving = ref(false)
const deleting = ref(false)
const loading = ref(false)
const error = ref('')
const showForm = ref(false)
const showPassword = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const deleteTarget = ref(null)
const passwordTarget = ref(null)
const errors = ref({})
const passwordErrors = ref({})

const users = ref([])

const form = ref(blankForm())
const passwordForm = ref({ password: '' })

function blankForm() {
  return { name: '', email: '', password: '', role: USER_ROLES[0].value }
}

async function fetchUsers() {
  loading.value = true
  error.value = ''
  try {
    const response = await getUsers(props.scope)
    const list = response?.data || response?.users || []
    users.value = Array.isArray(list) ? list : []
  } catch (e) {
    error.value = e.message || 'Unable to load users.'
  } finally {
    loading.value = false
  }
}

onMounted(fetchUsers)

function openForm(u) {
  editing.value = u ? u.id : null
  form.value = u
    ? { name: u.name, email: u.email, password: '', role: u.role }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name?.trim()) errs.name = 'Full name is required'
  if (!form.value.email?.trim()) {
    errs.email = 'Email is required'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.value.email.trim())) {
    errs.email = 'Enter a valid email address'
  }
  if (!editing.value && String(form.value.password || '').length < 6) {
    errs.password = 'Password must be at least 6 characters'
  }
  if (!form.value.role) errs.role = 'Role is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveUser() {
  if (saving.value) return
  if (!validate()) return

  saving.value = true
  errors.value = {}
  const payload = {
    name: form.value.name.trim(),
    email: form.value.email.trim(),
    role: form.value.role,
    ...(form.value.password ? { password: form.value.password } : {}),
  }

  try {
    if (editing.value) {
      await updateUser(props.scope, editing.value, payload)
      toast.success('User updated successfully')
    } else {
      await createUser(props.scope, payload)
      toast.success('User added successfully')
    }
    showForm.value = false
    currentPage.value = 1
    await fetchUsers()
  } catch (e) {
    if (e.status === 422 && e.errors) {
      errors.value = mapServerErrors(e.errors)
    } else {
      errors.value.form = e.message || 'Unable to save the user.'
    }
    toast.error(errors.value.form || 'Unable to save the user.')
  } finally {
    saving.value = false
  }
}

function openPassword(u) {
  passwordTarget.value = u
  passwordForm.value = { password: '' }
  passwordErrors.value = {}
  showPassword.value = true
}

async function savePassword() {
  if (saving.value) return
  if (String(passwordForm.value.password || '').length < 6) {
    passwordErrors.value = { password: 'Password must be at least 6 characters' }
    return
  }

  saving.value = true
  passwordErrors.value = {}
  try {
    await updateUser(props.scope, passwordTarget.value.id, {
      name: passwordTarget.value.name,
      email: passwordTarget.value.email,
      role: passwordTarget.value.role,
      password: passwordForm.value.password,
    })
    toast.success('Password updated successfully')
    showPassword.value = false
  } catch (e) {
    passwordErrors.value = e.status === 422 && e.errors
      ? mapServerErrors(e.errors)
      : { form: e.message || 'Unable to reset the password.' }
    toast.error(passwordErrors.value.form || 'Unable to reset the password.')
  } finally {
    saving.value = false
  }
}

function openDelete(u) {
  deleteTarget.value = u
  showDelete.value = true
}

async function confirmDelete() {
  if (deleting.value) return
  deleting.value = true
  try {
    await deleteUser(props.scope, deleteTarget.value.id)
    toast.success(`User ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    await fetchUsers()
  } catch (e) {
    toast.error(e.message || 'Unable to delete the user.')
  } finally {
    deleting.value = false
    deleteTarget.value = null
  }
}

const isSelf = (u) => u.id === auth.user?.id

const resetFilters = () => {
  search.value = ''
  filterRole.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterRole.value))

const filtered = computed(() =>
  users.value.filter((u) => {
    const q = search.value.toLowerCase()
    const match = !q || u.name?.toLowerCase().includes(q) || u.email?.toLowerCase().includes(q)
    const r = !filterRole.value || u.role === filterRole.value
    return match && r
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedUsers = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const roleLabel = (role) => ROLE_LABELS[role] || role

const metricCards = computed(() => {
  const activeRoles = new Set(users.value.map((u) => u.role))
  return [
    { id: 'total-users', label: 'Total Users', value: users.value.length, icon: 'bi bi-people', color: 'var(--primary)' },
    { id: 'roles', label: 'Roles', value: activeRoles.size, icon: 'bi bi-shield-lock', color: 'var(--teal)' },
    { id: 'staff', label: 'Staff', value: users.value.filter((u) => !['patient', ...SUPER_ADMIN_ROLES].includes(u.role)).length, icon: 'bi bi-person-badge', color: 'var(--info)' },
    { id: 'patients', label: 'Patients', value: users.value.filter((u) => u.role === 'patient').length, icon: 'bi bi-person-heart', color: 'var(--success)' },
  ]
})

const roleClass = (r) => ({
  'super-admin': 'badge-purple',
  'super admin': 'badge-purple',
  superadmin: 'badge-purple',
  admin: 'badge-purple',
  doctor: 'badge-primary',
  nurse: 'badge-info',
  receptionist: 'badge-success',
  pharmacy: 'badge-warning',
  'lab-technician': 'badge-info',
  patient: 'badge-success',
}[String(r || '').toLowerCase()] || 'badge-muted')

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'U'
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
<template>
  <div class="page">
    <PageHeader title="Users" subtitle="System accounts and access control.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleImport">
          <i class="bi bi-upload" aria-hidden="true"></i>
          Import
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-person-plus" aria-hidden="true"></i>
          Add User
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-users-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name or email…" label="Search users" />
      <select class="form-select" v-model="filterRole" aria-label="Filter by role" @change="onFilterChange">
        <option value="">All Roles</option>
        <option v-for="r in roleOptions" :key="r" :value="r">{{ r }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="users" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
      <template v-if="view === 'table'">
        <LoadingState v-if="userStore.loading" text="Loading users…" :rows="4" />
        <div v-else class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Created</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in userStore.users" :key="u.id">
                <td data-label="User">
                  <div class="cell-user">
                    <div class="avatar sm">{{ getInitials(u.name) }}</div>
                    <div>
                      <div class="name">{{ u.name }}</div>
                      <div class="meta">#{{ u.id }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Email"><span class="muted">{{ u.email }}</span></td>
                <td data-label="Role"><span class="badge" :class="roleClass(u.role)">{{ u.role }}</span></td>
                <td data-label="Status"><StatusBadge :status="userStatus(u)" /></td>
                <td data-label="Created"><span class="muted">{{ formatDate(u.created_at) }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                    <IconButton icon="bi bi-key" label="Reset password" @click="openPassword(u)" />
                    <IconButton icon="bi bi-person-x" label="Delete user" tone="danger" @click="openDelete(u)" />
                  </div>
                </td>
              </tr>
              <tr v-if="userStore.users.length === 0">
                <td colspan="6">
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
            v-for="u in userStore.users"
            :key="u.id"
            :avatar="getInitials(u.name)"
            :title="u.name"
            :subtitle="u.email"
            :id-tag="`User #${u.id}`"
            :status="userStatus(u)"
          >
            <div class="entity-meta"><i class="bi bi-shield-lock" aria-hidden="true"></i><span>Role</span><span class="badge" :class="roleClass(u.role)">{{ u.role }}</span></div>
            <div class="entity-meta"><i class="bi bi-clock-history" aria-hidden="true"></i><span>Created</span><strong>{{ formatDate(u.created_at) }}</strong></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                <IconButton icon="bi bi-key" label="Reset password" @click="openPassword(u)" />
                <IconButton icon="bi bi-person-x" label="Delete user" tone="danger" @click="openDelete(u)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="userStore.users.length === 0" icon="bi bi-people" title="No users found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>

      <!-- Pagination -->
      <div v-if="userStore.pagination.last_page > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ userStore.pagination.total }} users</span>
        <AppPagination :current-page="userStore.pagination.current_page" :total-pages="userStore.pagination.last_page" @change="goPage" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit User' : 'Add User'">
      <form @submit.prevent="saveUser" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="u-name">Full name</label>
            <input id="u-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. John Doe" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="u-email">Email</label>
            <input id="u-email" class="form-control" :class="{ 'is-invalid': errors.email }" type="email" v-model="form.email" placeholder="e.g. john.doe@hospital.com" />
            <div v-if="errors.email" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}</div>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="u-role">Role</label>
            <select id="u-role" class="form-control form-select" v-model="form.role">
              <option v-for="r in roleOptions" :key="r" :value="r">{{ r }}</option>
            </select>
          </div>
          <div class="form-group" v-if="!editing">
            <label class="form-label" for="u-password">Password</label>
            <input id="u-password" class="form-control" type="password" v-model="form.password" placeholder="Leave blank to use default" />
          </div>
        </div>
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
    <AppModal v-model="showPassword" :title="`Reset password — ${passwordTarget?.name || ''}`">
      <div class="form-group">
        <label class="form-label" for="u-new-password">New password</label>
        <input id="u-new-password" class="form-control" type="password" v-model="passwordForm.password" placeholder="Enter a new password" />
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showPassword = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="confirmPassword" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-key" aria-hidden="true"></i>
          Reset Password
        </button>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete user?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this user'} from the system. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useUserStore } from '../../stores/userStore'
import { getInitials, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'

const toast = useToast()
const userStore = useUserStore()

const roleOptions = ['admin', 'doctor', 'nurse', 'pharmacy', 'receptionist', 'lab-technician', 'patient']

const search = ref('')
const filterRole = ref('')
const currentPage = ref(1)
const view = ref('table')

const saving = ref(false)
const showForm = ref(false)
const showPassword = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const passwordTarget = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const form = ref(blankForm())
const passwordForm = ref({ password: '' })

const PER_PAGE = 20

function blankForm() {
  return { name: '', email: '', role: roleOptions[1], password: '' }
}

function openForm(u) {
  editing.value = u ? u.id : null
  form.value = u ? { name: u.name, email: u.email, role: u.role, password: '' } : blankForm()
  errors.value = {}
  showForm.value = true
}

function openPassword(u) {
  passwordTarget.value = u
  passwordForm.value = { password: '' }
  showPassword.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Full name is required'
  if (!form.value.email.trim()) {
    errs.email = 'Email is required'
  } else if (!form.value.email.includes('@')) {
    errs.email = 'Enter a valid email address'
  }
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveUser() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = { name: form.value.name, email: form.value.email, role: form.value.role }
    if (!editing.value && form.value.password) payload.password = form.value.password
    if (editing.value) {
      await userStore.editUser(editing.value, payload)
      toast.success('User updated successfully')
    } else {
      await userStore.addUser(payload)
      toast.success('User added successfully')
    }
    showForm.value = false
    currentPage.value = 1
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

async function confirmPassword() {
  if (saving.value) return
  if (!passwordForm.value.password.trim()) {
    toast.error('Enter a new password')
    return
  }
  saving.value = true
  try {
    await userStore.editUser(passwordTarget.value.id, { password: passwordForm.value.password })
    toast.success(`Password reset for ${passwordTarget.value.name}`)
    showPassword.value = false
    passwordTarget.value = null
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openDelete(u) {
  deleteTarget.value = u
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await userStore.removeUser(deleteTarget.value.id)
    toast.success(`User ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
}

const handleImport = () => {
  toast.info('User import is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterRole.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterRole.value))

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await userStore.fetchUsers({ search: search.value, role: filterRole.value, page: currentPage.value, per_page: PER_PAGE })
  } catch (error) {
    toast.error(error.message)
  }
}

function goPage(page) {
  currentPage.value = page
  load()
}

let searchTimer = null
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    load()
  }, 300)
})

onMounted(load)

const start = computed(() => (userStore.pagination.total === 0 ? 0 : (userStore.pagination.current_page - 1) * userStore.pagination.per_page + 1))
const end = computed(() => Math.min(userStore.pagination.current_page * userStore.pagination.per_page, userStore.pagination.total))

const activeCount = computed(() => userStore.users.filter((u) => userStatus(u) === 'Active').length)
const inactiveCount = computed(() => userStore.users.filter((u) => userStatus(u) === 'Inactive').length)

const metricCards = computed(() => [
  { id: 'total-users', label: 'Total Users', value: userStore.pagination.total, icon: 'bi bi-people', color: 'var(--primary)' },
  { id: 'active', label: 'Active', value: activeCount.value, icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'inactive', label: 'Inactive', value: inactiveCount.value, icon: 'bi bi-person-x', color: 'var(--warning)' },
  { id: 'roles', label: 'Roles', value: roleOptions.length, icon: 'bi bi-shield-lock', color: 'var(--purple)' },
])

const roleClass = (r) => ({
  admin: 'badge-purple',
  doctor: 'badge-primary',
  nurse: 'badge-info',
  pharmacy: 'badge-success',
  receptionist: 'badge-success',
  'lab-technician': 'badge-warning',
  patient: 'badge-muted',
}[String(r || '').toLowerCase()] || 'badge-muted')

const userStatus = (u) => (u.status ? u.status : 'Active')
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
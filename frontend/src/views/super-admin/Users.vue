<template>
  <div class="page">
    <PageHeader title="Users" subtitle="All platform users and their roles.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-person-plus" aria-hidden="true"></i>
          Add User
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="super-admin-users-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search users…" label="Search users" @update:model-value="onSearch" />
      <select class="form-select" v-model="filterRole" aria-label="Filter by role" @change="onFilterRole">
        <option value="">All Roles</option>
        <option v-for="r in roleOptions" :key="r" :value="r">{{ roleLabel(r) }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="super-users" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="userStore.loading && !users.length" />
      <template v-else-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>User</th>
                <th>Role</th>
                <th>Created</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in users" :key="u.id">
                <td data-label="User">
                  <div class="cell-user">
                    <div class="avatar sm">{{ getInitials(u.name) }}</div>
                    <div>
                      <div class="name">{{ u.name }}</div>
                      <div class="meta">{{ u.email }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Role"><span class="badge" :class="roleClass(u.role)">{{ roleLabel(u.role) }}</span></td>
                <td data-label="Created"><span class="muted">{{ formatDate(u.created_at) }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                    <IconButton icon="bi bi-trash" label="Delete user" tone="danger" @click="openDelete(u)" />
                  </div>
                </td>
              </tr>
              <tr v-if="users.length === 0">
                <td colspan="4">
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
            v-for="u in users"
            :key="u.id"
            :avatar="getInitials(u.name)"
            :title="u.name"
            :subtitle="u.email"
            :id-tag="`User #${u.id}`"
          >
            <div class="entity-meta"><i class="bi bi-shield-lock" aria-hidden="true"></i><span>Role</span><span class="badge" :class="roleClass(u.role)">{{ roleLabel(u.role) }}</span></div>
            <div class="entity-meta"><i class="bi bi-calendar3" aria-hidden="true"></i><span>Created</span><strong>{{ formatDate(u.created_at) }}</strong></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                <IconButton icon="bi bi-trash" label="Delete user" tone="danger" @click="openDelete(u)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="users.length === 0" icon="bi bi-people" title="No users found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>
      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} users</span>
        <AppPagination :current-page="page" :total-pages="totalPages" @change="onPage" />
      </div>
    </div>

    <!-- Add / Edit user modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit User' : 'Add User'">
      <form @submit.prevent="saveUser" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="u-name">Full name</label>
            <input id="u-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Olivia Carter" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="u-email">Email</label>
            <input id="u-email" class="form-control" :class="{ 'is-invalid': errors.email }" v-model="form.email" type="email" placeholder="user@hospital.com" />
            <div v-if="errors.email" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.email }}</div>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="u-role">Role</label>
          <select id="u-role" class="form-control form-select" v-model="form.role">
            <option v-for="r in roleOptions" :key="r" :value="r">{{ roleLabel(r) }}</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label" for="u-password">Password</label>
          <input id="u-password" class="form-control" :class="{ 'is-invalid': errors.password }" v-model="form.password" type="password" :placeholder="editing ? 'Leave blank to keep current' : 'Min. 6 characters'" autocomplete="new-password" />
          <div v-if="errors.password" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.password }}</div>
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

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete user?"
      :message="`This will permanently delete ${deleteTarget?.name || 'this user'}. This action cannot be undone.`"
      confirm-text="Delete"
      :loading="saving"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import { getInitials, formatDate } from '../../utils/formatters.js'

const toast = useToast()
const authStore = useAuthStore()
const userStore = useUserStore()

const BASE_ROLES = ['admin', 'doctor', 'nurse', 'pharmacy', 'receptionist', 'lab-technician', 'patient']

const view = ref('table')
const search = ref('')
const filterRole = ref('')
const page = ref(1)
const perPage = 10

const saving = ref(false)
const showForm = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const roleOptions = computed(() => {
  const own = String(authStore.user?.role || '').toLowerCase()
  const options = [...BASE_ROLES]
  if (['super-admin', 'super admin', 'superadmin'].includes(own)) options.unshift('super-admin')
  return options
})

const users = computed(() => userStore.users)
const total = computed(() => userStore.pagination.total || users.value.length)
const totalPages = computed(() => Math.max(1, userStore.pagination.last_page || 1))
const start = computed(() => (total.value === 0 ? 0 : (page.value - 1) * perPage + 1))
const end = computed(() => Math.min(page.value * perPage, total.value))

const hasActiveFilters = computed(() => Boolean(search.value || filterRole.value))

const form = ref(blankForm())

function blankForm() {
  return { name: '', email: '', role: 'receptionist', password: '' }
}

function roleLabel(role) {
  return String(role || '')
    .split(/[-_ ]/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ')
}

function roleClass(role) {
  return {
    'super-admin': 'badge-purple',
    'admin': 'badge-primary',
    'doctor': 'badge-info',
    'nurse': 'badge-success',
    'pharmacy': 'badge-warning',
    'receptionist': 'badge-warning',
    'lab-technician': 'badge-muted',
    'patient': 'badge-info',
  }[String(role).toLowerCase()] || 'badge-muted'
}

async function loadUsers() {
  try {
    await userStore.fetchUsers({
      page: page.value,
      per_page: perPage,
      search: search.value || undefined,
      role: filterRole.value || undefined,
    })
  } catch (e) {
    toast.error(e.message)
  }
}

function onSearch() {
  page.value = 1
  loadUsers()
}

function onFilterRole() {
  page.value = 1
  loadUsers()
}

function onPage(p) {
  page.value = p
  loadUsers()
}

const resetFilters = () => {
  search.value = ''
  filterRole.value = ''
  onSearch()
}

function openForm(u) {
  editing.value = u ? u.id : null
  form.value = u
    ? { name: u.name, email: u.email, role: u.role, password: '' }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Full name is required'
  if (!form.value.email.trim()) errs.email = 'Email is required'
  else if (!/^\S+@\S+\.\S+$/.test(form.value.email)) errs.email = 'Enter a valid email address'
  if (!form.value.role) errs.role = 'Role is required'
  if (!editing.value && !form.value.password) errs.password = 'Password is required'
  else if (form.value.password && form.value.password.length < 6) errs.password = 'Password must be at least 6 characters'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveUser() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = { name: form.value.name, email: form.value.email, role: form.value.role }
    if (form.value.password) payload.password = form.value.password
    if (editing.value) {
      await userStore.editUser(editing.value, payload)
      toast.success('User updated successfully')
    } else {
      await userStore.addUser(payload)
      toast.success('User added successfully')
    }
    showForm.value = false
    loadUsers()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

function openDelete(u) {
  deleteTarget.value = u
  showDelete.value = true
}

async function confirmDelete() {
  if (saving.value) return
  saving.value = true
  try {
    await userStore.removeUser(deleteTarget.value.id)
    toast.success('User deleted successfully')
    showDelete.value = false
    deleteTarget.value = null
    loadUsers()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const roleCounts = computed(() => {
  const counts = {}
  users.value.forEach((u) => {
    const key = String(u.role || '').toLowerCase()
    counts[key] = (counts[key] || 0) + 1
  })
  return counts
})

const metricCards = computed(() => [
  { id: 'total-users', label: 'Total Users', value: String(total.value), icon: 'bi bi-people', color: 'var(--primary)' },
  { id: 'admins', label: 'Admins', value: String(roleCounts.value['admin'] || 0), icon: 'bi bi-person-badge', color: 'var(--purple)' },
  { id: 'doctors', label: 'Doctors', value: String(roleCounts.value['doctor'] || 0), icon: 'bi bi-heart-pulse', color: 'var(--info)' },
  { id: 'patients', label: 'Patients', value: String(roleCounts.value['patient'] || 0), icon: 'bi bi-person-heart', color: 'var(--success)' },
])

onMounted(loadUsers)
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
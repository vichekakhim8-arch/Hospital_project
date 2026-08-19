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
      <select class="form-select" v-model="filterRole" aria-label="Filter by role" @change="currentPage = 1">
        <option value="">All Roles</option>
        <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
      </select>
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="users" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
      <template v-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>User</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Last Login</th>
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
                <td data-label="Role"><span class="badge" :class="roleClass(u.role)">{{ u.role }}</span></td>
                <td data-label="Status"><StatusBadge :status="u.status" /></td>
                <td data-label="Last Login"><span class="muted">{{ u.lastLogin }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                    <IconButton icon="bi bi-key" label="Reset password" @click="resetPassword(u)" />
                    <IconButton icon="bi bi-person-x" label="Disable user" tone="danger" @click="openDisable(u)" />
                  </div>
                </td>
              </tr>
              <tr v-if="pagedUsers.length === 0">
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
            v-for="u in pagedUsers"
            :key="u.id"
            :avatar="initials(u.name)"
            :title="u.name"
            :subtitle="u.email"
            :id-tag="`User #${u.id}`"
            :status="u.status"
          >
            <div class="entity-meta"><i class="bi bi-shield-lock" aria-hidden="true"></i><span>Role</span><span class="badge" :class="roleClass(u.role)">{{ u.role }}</span></div>
            <div class="entity-meta"><i class="bi bi-clock-history" aria-hidden="true"></i><span>Last login</span><strong>{{ u.lastLogin }}</strong></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                <IconButton icon="bi bi-key" label="Reset password" @click="resetPassword(u)" />
                <IconButton icon="bi bi-person-x" label="Disable user" tone="danger" @click="openDisable(u)" />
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
              <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="u-status">Status</label>
            <select id="u-status" class="form-control form-select" v-model="form.status">
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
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

    <!-- Disable confirmation -->
    <ConfirmDialog
      v-model="showDisable"
      title="Disable user?"
      :message="`This will revoke access for ${disableTarget?.name || 'this user'} immediately. They can be re-enabled later.`"
      confirm-text="Disable"
      @confirm="confirmDisable"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const roles = ['Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Lab Technician']

const search = ref('')
const filterRole = ref('')
const filterStatus = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 7
const view = ref('table')

const saving = ref(false)
const showForm = ref(false)
const showDisable = ref(false)
const editing = ref(null)
const disableTarget = ref(null)
const errors = ref({})

const users = ref([
  { id: 1, name: 'John Doe', email: 'john.doe@hospital.com', role: 'Administrator', status: 'Active', lastLogin: '2 min ago' },
  { id: 2, name: 'Maria Garcia', email: 'maria.g@hospital.com', role: 'Doctor', status: 'Active', lastLogin: '14 min ago' },
  { id: 3, name: 'Ahmed Khan', email: 'ahmed.k@hospital.com', role: 'Doctor', status: 'Inactive', lastLogin: '2 days ago' },
  { id: 4, name: 'Lucy Smith', email: 'lucy.s@hospital.com', role: 'Nurse', status: 'Active', lastLogin: '1 hour ago' },
  { id: 5, name: 'Robert Lee', email: 'robert.l@hospital.com', role: 'Lab Technician', status: 'Active', lastLogin: '3 hours ago' },
  { id: 6, name: 'Nina Patel', email: 'nina.p@hospital.com', role: 'Doctor', status: 'Active', lastLogin: 'Yesterday' },
  { id: 7, name: 'Paul Adams', email: 'paul.a@hospital.com', role: 'Receptionist', status: 'Inactive', lastLogin: '5 days ago' },
  { id: 8, name: 'Sara Wong', email: 'sara.w@hospital.com', role: 'Nurse', status: 'Active', lastLogin: '30 min ago' },
  { id: 9, name: 'Tom Becker', email: 'tom.b@hospital.com', role: 'Receptionist', status: 'Active', lastLogin: '12 min ago' },
  { id: 10, name: 'Emma Wilson', email: 'emma.w@hospital.com', role: 'Lab Technician', status: 'Active', lastLogin: '6 hours ago' },
])

const form = ref(blankForm())

function blankForm() {
  return { name: '', email: '', role: roles[1], status: 'Active', lastLogin: '—' }
}

function openForm(u) {
  editing.value = u ? u.id : null
  form.value = u ? { ...u } : blankForm()
  errors.value = {}
  showForm.value = true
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

function saveUser() {
  if (saving.value) return
  if (!validate()) return
  if (isSuperAdminRole(form.value.role)) {
    toast.error('The Super Admin role cannot be assigned here')
    return
  }
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = users.value.findIndex((x) => x.id === editing.value)
      if (i > -1) users.value[i] = { ...users.value[i], ...form.value }
      toast.success('User updated successfully')
    } else {
      const id = Math.max(0, ...users.value.map((x) => x.id)) + 1
      users.value.unshift({ ...form.value, id })
      toast.success('User added successfully')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

function resetPassword(u) {
  toast.success(`Password reset link sent to ${u.email}`)
}

function openDisable(u) {
  disableTarget.value = u
  showDisable.value = true
}

function confirmDisable() {
  const u = users.value.find((x) => x.id === disableTarget.value.id)
  if (u) {
    u.status = 'Inactive'
    toast.success(`User ${u.name} disabled`)
  }
  showDisable.value = false
  disableTarget.value = null
}

const handleImport = () => {
  toast.info('User import is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterRole.value = ''
  filterStatus.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterRole.value || filterStatus.value || dateFilter.value))

const isSuperAdminRole = (role = '') => ['Super Admin', 'super-admin', 'superadmin'].includes(String(role).trim().toLowerCase()) || String(role).toLowerCase().includes('super admin')

const visibleUsers = computed(() => users.value.filter((u) => !isSuperAdminRole(u.role)))

const filtered = computed(() =>
  visibleUsers.value.filter((u) => {
    const q = search.value.toLowerCase()
    const match = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    const r = !filterRole.value || u.role === filterRole.value
    const s = !filterStatus.value || u.status === filterStatus.value
    const d = !dateFilter.value || toDateKey(u.lastLogin) === dateFilter.value
    return match && r && s && d
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedUsers = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const countBy = (s) => visibleUsers.value.filter((u) => u.status === s).length

const metricCards = computed(() => [
  { id: 'total-users', label: 'Total Users', value: visibleUsers.value.length, icon: 'bi bi-people', color: 'var(--primary)' },
  { id: 'active', label: 'Active', value: countBy('Active'), icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'inactive', label: 'Inactive', value: countBy('Inactive'), icon: 'bi bi-person-x', color: 'var(--warning)' },
  { id: 'roles', label: 'Roles', value: roles.length, icon: 'bi bi-shield-lock', color: 'var(--purple)' },
])

const roleClass = (r) => ({
  'Administrator': 'badge-purple',
  'Doctor': 'badge-primary',
  'Nurse': 'badge-info',
  'Receptionist': 'badge-success',
  'Lab Technician': 'badge-warning',
}[r] || 'badge-muted')

const initials = (name) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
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

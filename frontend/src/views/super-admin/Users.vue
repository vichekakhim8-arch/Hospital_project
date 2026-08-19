<template>
  <div class="page">
    <PageHeader title="Users" subtitle="All platform users across every hospital.">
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

    <DraggableStatGrid :cards="metricCards" storage-key="super-admin-users-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search users…" label="Search users" @update:model-value="currentPage = 1" />
      <select class="form-select" v-model="filterHospital" aria-label="Filter by hospital" @change="currentPage = 1">
        <option value="">All Hospitals</option>
        <option v-for="h in hospitals" :key="h" :value="h">{{ h }}</option>
      </select>
      <select class="form-select" v-model="filterRole" aria-label="Filter by role" @change="currentPage = 1">
        <option value="">All Roles</option>
        <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="super-users" />
    </div>

    <div class="card view-fade">
      <template v-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>User</th>
                <th>Hospital</th>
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
                    <div><div class="name">{{ u.name }}</div><div class="meta">#{{ u.id }}</div></div>
                  </div>
                </td>
                <td data-label="Hospital"><span class="muted">{{ u.hospital }}</span></td>
                <td data-label="Role"><span class="badge" :class="roleClass(u.role)">{{ u.role }}</span></td>
                <td data-label="Status"><StatusBadge :status="u.status" /></td>
                <td data-label="Last Login"><span class="muted">{{ u.lastLogin }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                    <IconButton icon="bi bi-key" label="Reset password" @click="resetPassword(u)" />
                    <IconButton icon="bi bi-person-x" :label="u.status === 'Active' ? 'Disable user' : 'Enable user'" tone="danger" @click="openToggle(u)" />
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
            :subtitle="u.hospital"
            :id-tag="`User #${u.id}`"
            :status="u.status"
          >
            <div class="entity-meta"><i class="bi bi-shield-lock" aria-hidden="true"></i><span>Role</span><span class="badge" :class="roleClass(u.role)">{{ u.role }}</span></div>
            <div class="entity-meta"><i class="bi bi-clock-history" aria-hidden="true"></i><span>Last login</span><strong>{{ u.lastLogin }}</strong></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-pencil" label="Edit user" @click="openForm(u)" />
                <IconButton icon="bi bi-key" label="Reset password" @click="resetPassword(u)" />
                <IconButton icon="bi bi-person-x" :label="u.status === 'Active' ? 'Disable user' : 'Enable user'" tone="danger" @click="openToggle(u)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="pagedUsers.length === 0" icon="bi bi-people" title="No users found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>
      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} users</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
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
            <input id="u-email" class="form-control" v-model="form.email" type="email" placeholder="user@hospital.com" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="u-hospital">Hospital</label>
            <select id="u-hospital" class="form-control form-select" v-model="form.hospital">
              <option v-for="h in hospitals" :key="h" :value="h">{{ h }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="u-role">Role</label>
            <select id="u-role" class="form-control form-select" v-model="form.role">
              <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="u-status">Status</label>
          <select id="u-status" class="form-control form-select" v-model="form.status">
            <option>Active</option>
            <option>Inactive</option>
          </select>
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

    <!-- Enable / Disable confirmation -->
    <ConfirmDialog
      v-model="showToggle"
      :title="toggleTarget?.status === 'Active' ? 'Disable user?' : 'Enable user?'"
      :message="`${toggleTarget?.status === 'Active' ? 'Disable' : 'Enable'} access for ${toggleTarget?.name || 'this user'}?`"
      :confirm-text="toggleTarget?.status === 'Active' ? 'Disable' : 'Enable'"
      @confirm="confirmToggle"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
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
const authStore = useAuthStore()

const hospitals = ['Central Medical', 'Northside Clinic', 'Eastview Hospital', 'Southgate Care', 'Westend Health']
const roles = ['Super Admin', 'Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Lab Technician']
const search = ref('')
const filterHospital = ref('')
const filterRole = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 7
const view = ref('table')

const saving = ref(false)
const showForm = ref(false)
const showToggle = ref(false)
const editing = ref(null)
const toggleTarget = ref(null)
const errors = ref({})

const users = ref([
  { id: 1, name: 'Olivia Carter', email: 'o.carter@hospital.com', hospital: 'Central Medical', role: 'Super Admin', status: 'Active', lastLogin: '2 min ago' },
  { id: 2, name: 'Liam Brooks', email: 'l.brooks@hospital.com', hospital: 'Northside Clinic', role: 'Administrator', status: 'Active', lastLogin: '14 min ago' },
  { id: 3, name: 'Sophia Reed', email: 's.reed@hospital.com', hospital: 'Eastview Hospital', role: 'Doctor', status: 'Inactive', lastLogin: '2 days ago' },
  { id: 4, name: 'Noah Bennett', email: 'n.bennett@hospital.com', hospital: 'Southgate Care', role: 'Nurse', status: 'Active', lastLogin: '1 hour ago' },
  { id: 5, name: 'Emma Foster', email: 'e.foster@hospital.com', hospital: 'Westend Health', role: 'Lab Technician', status: 'Active', lastLogin: '3 hours ago' },
  { id: 6, name: 'Lucas Gray', email: 'l.gray@hospital.com', hospital: 'Central Medical', role: 'Receptionist', status: 'Active', lastLogin: 'Yesterday' },
  { id: 7, name: 'Ava Hughes', email: 'a.hughes@hospital.com', hospital: 'Northside Clinic', role: 'Administrator', status: 'Inactive', lastLogin: '5 days ago' },
  { id: 8, name: 'Mason Price', email: 'm.price@hospital.com', hospital: 'Eastview Hospital', role: 'Doctor', status: 'Active', lastLogin: '30 min ago' },
  { id: 9, name: 'Isla Ward', email: 'i.ward@hospital.com', hospital: 'Southgate Care', role: 'Nurse', status: 'Active', lastLogin: '12 min ago' },
  { id: 10, name: 'Ethan Cole', email: 'e.cole@hospital.com', hospital: 'Westend Health', role: 'Lab Technician', status: 'Active', lastLogin: '6 hours ago' },
])

const form = ref(blankForm())

function blankForm() {
  return { name: '', email: '', hospital: hospitals[0], role: 'Receptionist', status: 'Active' }
}

function openForm(u) {
  editing.value = u ? u.id : null
  form.value = u ? { name: u.name, email: u.email, hospital: u.hospital, role: u.role, status: u.status } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Full name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

const isOwnAccount = (u) => Number(u.id) === Number(authStore.user?.id)

function saveUser() {
  if (saving.value) return
  if (!validate()) return
  if (editing.value && isOwnAccount({ id: editing.value }) && form.value.role !== 'Super Admin') {
    toast.error('You cannot demote your own Super Admin account')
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
      users.value.unshift({ ...form.value, id, lastLogin: 'Never' })
      toast.success('User added successfully')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 500)
}

function resetPassword(u) {
  toast.info(`Password reset email sent to ${u.email}`)
}

function openToggle(u) {
  if (isOwnAccount(u)) {
    toast.warning('You cannot disable your own account')
    return
  }
  toggleTarget.value = u
  showToggle.value = true
}

function confirmToggle() {
  toggleTarget.value.status = toggleTarget.value.status === 'Active' ? 'Inactive' : 'Active'
  toast.success(`${toggleTarget.value.name} is now ${toggleTarget.value.status}`)
  showToggle.value = false
  toggleTarget.value = null
}

const handleImport = () => {
  toast.info('User import is opening\u2026')
}

const resetFilters = () => {
  search.value = ''
  filterHospital.value = ''
  filterRole.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterHospital.value || filterRole.value || dateFilter.value))

const filtered = computed(() =>
  users.value.filter(u => {
    const q = search.value.toLowerCase()
    const match = !q || u.name.toLowerCase().includes(q) || String(u.id).includes(q)
    const h = !filterHospital.value || u.hospital === filterHospital.value
    const r = !filterRole.value || u.role === filterRole.value
    const d = !dateFilter.value || toDateKey(u.lastLogin) === dateFilter.value
    return match && h && r && d
  })
)
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedUsers = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const activeCount = computed(() => users.value.filter((u) => u.status === 'Active').length)
const inactiveCount = computed(() => users.value.filter((u) => u.status === 'Inactive').length)

const metricCards = computed(() => [
  { id: 'total-users', label: 'Total Users', value: users.value.length + 8410, icon: 'bi bi-people', color: 'var(--primary)' },
  { id: 'active', label: 'Active', value: activeCount.value, icon: 'bi bi-person-check', color: 'var(--success)' },
  { id: 'inactive', label: 'Inactive', value: inactiveCount.value, icon: 'bi bi-person-x', color: 'var(--warning)' },
  { id: 'hospitals', label: 'Hospitals', value: '12', icon: 'bi bi-hospital', color: 'var(--purple)' },
])

const roleClass = (r) => ({
  'Super Admin': 'badge-purple',
  'Administrator': 'badge-primary',
  'Doctor': 'badge-info',
  'Nurse': 'badge-success',
  'Receptionist': 'badge-warning',
  'Lab Technician': 'badge-muted',
}[r] || 'badge-muted')

const initials = (name) => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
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

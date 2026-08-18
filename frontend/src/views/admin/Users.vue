<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Users</h1>
        <p class="page-subtitle">System accounts and access control.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-upload"></i> Import</button>
        <button class="btn btn-primary"><i class="bi bi-person-plus"></i> Add User</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--primary)"><i class="bi bi-people"></i></div>
        <div class="stat-body"><span class="stat-value">214</span><span class="stat-label">Total Users</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--success)"><i class="bi bi-person-check"></i></div>
        <div class="stat-body"><span class="stat-value">198</span><span class="stat-label">Active</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--warning)"><i class="bi bi-person-x"></i></div>
        <div class="stat-body"><span class="stat-value">16</span><span class="stat-label">Inactive</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--purple)"><i class="bi bi-shield-lock"></i></div>
        <div class="stat-body"><span class="stat-value">5</span><span class="stat-label">Roles</span></div>
      </div>
    </div>

    <div class="toolbar">
      <div class="search-bar">
        <i class="bi bi-search"></i>
        <input class="form-control" type="search" placeholder="Search users..." v-model="search" @input="currentPage = 1" />
      </div>
      <select class="form-select" v-model="filterRole" @change="currentPage = 1">
        <option value="">All Roles</option>
        <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
      </select>
      <select class="form-select" v-model="filterStatus" @change="currentPage = 1">
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Inactive">Inactive</option>
      </select>
    </div>

    <div class="card">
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
                  <div><div class="name">{{ u.name }}</div><div class="meta">#{{ u.id }}</div></div>
                </div>
              </td>
              <td data-label="Email"><span class="muted">{{ u.email }}</span></td>
              <td data-label="Role"><span class="badge" :class="roleClass(u.role)">{{ u.role }}</span></td>
              <td data-label="Status"><span class="badge" :class="u.status === 'Active' ? 'badge-success' : 'badge-muted'">{{ u.status }}</span></td>
              <td data-label="Last Login"><span class="muted">{{ u.lastLogin }}</span></td>
              <td data-label="Actions">
                <div class="row-actions" style="justify-content:flex-end">
                  <button class="btn btn-ghost btn-sm" title="Edit"><i class="bi bi-pencil"></i></button>
                  <button class="btn btn-ghost btn-sm" title="Reset password"><i class="bi bi-key"></i></button>
                  <button class="btn btn-ghost btn-sm text-danger" title="Disable"><i class="bi bi-person-x"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="pagedUsers.length === 0">
              <td colspan="6">
                <div class="empty-state"><i class="bi bi-people"></i><h4>No users found</h4></div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="card-pad flex items-center" style="border-top:1px solid var(--border)">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} users</span>
        <div class="pagination">
          <button class="page-btn" :disabled="currentPage === 1" @click="currentPage--"><i class="bi bi-chevron-left"></i></button>
          <button v-for="p in totalPages" :key="p" class="page-btn" :class="{ active: p === currentPage }" @click="currentPage = p">{{ p }}</button>
          <button class="page-btn" :disabled="currentPage === totalPages" @click="currentPage++"><i class="bi bi-chevron-right"></i></button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const roles = ['Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Lab Technician']
const search = ref('')
const filterRole = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const perPage = 7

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

const filtered = computed(() =>
  users.value.filter(u => {
    const q = search.value.toLowerCase()
    const match = !q || u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q)
    const r = !filterRole.value || u.role === filterRole.value
    const s = !filterStatus.value || u.status === filterStatus.value
    return match && r && s
  })
)
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedUsers = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const roleClass = (r) => ({
  'Administrator': 'badge-purple',
  'Doctor': 'badge-primary',
  'Nurse': 'badge-info',
  'Receptionist': 'badge-success',
  'Lab Technician': 'badge-warning',
}[r] || 'badge-muted')

const initials = (name) => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
</script>

<style scoped>
.text-danger { color: var(--danger); }
</style>

<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Users</h1>
        <p class="page-subtitle">All platform users across every hospital.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-upload"></i> Import</button>
        <button class="btn btn-primary"><i class="bi bi-person-plus"></i> Add User</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--primary)"><i class="bi bi-people"></i></div>
        <div class="stat-body"><span class="stat-value">8,420</span><span class="stat-label">Total Users</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--success)"><i class="bi bi-person-check"></i></div>
        <div class="stat-body"><span class="stat-value">7,910</span><span class="stat-label">Active</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--warning)"><i class="bi bi-person-x"></i></div>
        <div class="stat-body"><span class="stat-value">510</span><span class="stat-label">Inactive</span></div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--purple)"><i class="bi bi-hospital"></i></div>
        <div class="stat-body"><span class="stat-value">12</span><span class="stat-label">Hospitals</span></div>
      </div>
    </div>

    <div class="toolbar">
      <div class="search-bar">
        <i class="bi bi-search"></i>
        <input class="form-control" type="search" placeholder="Search users..." v-model="search" @input="currentPage = 1" />
      </div>
      <select class="form-select" v-model="filterHospital" @change="currentPage = 1">
        <option value="">All Hospitals</option>
        <option v-for="h in hospitals" :key="h" :value="h">{{ h }}</option>
      </select>
      <select class="form-select" v-model="filterRole" @change="currentPage = 1">
        <option value="">All Roles</option>
        <option v-for="r in roles" :key="r" :value="r">{{ r }}</option>
      </select>
    </div>

    <div class="card">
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

const hospitals = ['Central Medical', 'Northside Clinic', 'Eastview Hospital', 'Southgate Care', 'Westend Health']
const roles = ['Super Admin', 'Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Lab Technician']
const search = ref('')
const filterHospital = ref('')
const filterRole = ref('')
const currentPage = ref(1)
const perPage = 7

const users = ref([
  { id: 1, name: 'Olivia Carter', hospital: 'Central Medical', role: 'Super Admin', status: 'Active', lastLogin: '2 min ago' },
  { id: 2, name: 'Liam Brooks', hospital: 'Northside Clinic', role: 'Administrator', status: 'Active', lastLogin: '14 min ago' },
  { id: 3, name: 'Sophia Reed', hospital: 'Eastview Hospital', role: 'Doctor', status: 'Inactive', lastLogin: '2 days ago' },
  { id: 4, name: 'Noah Bennett', hospital: 'Southgate Care', role: 'Nurse', status: 'Active', lastLogin: '1 hour ago' },
  { id: 5, name: 'Emma Foster', hospital: 'Westend Health', role: 'Lab Technician', status: 'Active', lastLogin: '3 hours ago' },
  { id: 6, name: 'Lucas Gray', hospital: 'Central Medical', role: 'Receptionist', status: 'Active', lastLogin: 'Yesterday' },
  { id: 7, name: 'Ava Hughes', hospital: 'Northside Clinic', role: 'Administrator', status: 'Inactive', lastLogin: '5 days ago' },
  { id: 8, name: 'Mason Price', hospital: 'Eastview Hospital', role: 'Doctor', status: 'Active', lastLogin: '30 min ago' },
  { id: 9, name: 'Isla Ward', hospital: 'Southgate Care', role: 'Nurse', status: 'Active', lastLogin: '12 min ago' },
  { id: 10, name: 'Ethan Cole', hospital: 'Westend Health', role: 'Lab Technician', status: 'Active', lastLogin: '6 hours ago' },
])

const filtered = computed(() =>
  users.value.filter(u => {
    const q = search.value.toLowerCase()
    const match = !q || u.name.toLowerCase().includes(q) || String(u.id).includes(q)
    const h = !filterHospital.value || u.hospital === filterHospital.value
    const r = !filterRole.value || u.role === filterRole.value
    return match && h && r
  })
)
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedUsers = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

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
.text-danger { color: var(--danger); }
</style>

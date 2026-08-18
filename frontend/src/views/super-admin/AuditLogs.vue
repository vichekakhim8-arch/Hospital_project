<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Audit Logs</h1>
        <p class="page-subtitle">Track all critical actions across the platform.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-funnel"></i> Filters</button>
        <button class="btn btn-primary"><i class="bi bi-download"></i> Export</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-list-check"></i></div><div class="stat-body"><span class="stat-value">48,210</span><span class="stat-label">Total Events</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-person-check"></i></div><div class="stat-body"><span class="stat-value">12,402</span><span class="stat-label">User Actions</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-shield-exclamation"></i></div><div class="stat-body"><span class="stat-value">37</span><span class="stat-label">Security Events</span></div></div>
    </div>

    <div class="toolbar">
      <div class="search-bar">
        <i class="bi bi-search"></i>
        <input class="form-control" type="search" placeholder="Search logs..." v-model="search" @input="currentPage = 1" />
      </div>
      <select class="form-select" v-model="filterAction" @change="currentPage = 1">
        <option value="">All Actions</option>
        <option v-for="a in actions" :key="a" :value="a">{{ a }}</option>
      </select>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Action</th>
              <th>Hospital</th>
              <th>IP Address</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="log in pagedLogs" :key="log.id">
              <td data-label="Timestamp"><span class="muted">{{ log.time }}</span></td>
              <td data-label="User">
                <div class="cell-user"><div class="avatar sm">{{ initials(log.user) }}</div><div class="name">{{ log.user }}</div></div>
              </td>
              <td data-label="Action"><span class="badge" :class="actionClass(log.action)">{{ log.action }}</span></td>
              <td data-label="Hospital"><span class="muted">{{ log.hospital }}</span></td>
              <td data-label="IP Address"><span class="muted">{{ log.ip }}</span></td>
              <td data-label="Status"><span class="badge" :class="log.status === 'Success' ? 'badge-success' : 'badge-danger'">{{ log.status }}</span></td>
            </tr>
            <tr v-if="pagedLogs.length === 0">
              <td colspan="6"><div class="empty-state"><i class="bi bi-journal-x"></i><h4>No logs found</h4></div></td>
            </tr>
          </tbody>
        </table>
      </div>
      <div class="card-pad flex items-center" style="border-top:1px solid var(--border)">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} events</span>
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

const actions = ['Login', 'Create', 'Update', 'Delete', 'Export', 'Config Change']
const search = ref('')
const filterAction = ref('')
const currentPage = ref(1)
const perPage = 8

const logs = ref([
  { id: 1, time: 'Aug 18 09:42', user: 'Olivia Carter', action: 'Config Change', hospital: 'Central Medical', ip: '192.168.1.10', status: 'Success' },
  { id: 2, time: 'Aug 18 09:31', user: 'Liam Brooks', action: 'Login', hospital: 'Northside Clinic', ip: '10.0.2.14', status: 'Success' },
  { id: 3, time: 'Aug 18 09:20', user: 'Sophia Reed', action: 'Delete', hospital: 'Eastview Hospital', ip: '172.16.4.8', status: 'Success' },
  { id: 4, time: 'Aug 18 09:05', user: 'Unknown', action: 'Login', hospital: 'Westend Health', ip: '45.33.21.9', status: 'Failed' },
  { id: 5, time: 'Aug 18 08:58', user: 'Emma Foster', action: 'Export', hospital: 'Southgate Care', ip: '10.0.5.22', status: 'Success' },
  { id: 6, time: 'Aug 18 08:40', user: 'Lucas Gray', action: 'Update', hospital: 'Central Medical', ip: '192.168.1.30', status: 'Success' },
  { id: 7, time: 'Aug 18 08:22', user: 'Ava Hughes', action: 'Create', hospital: 'Northside Clinic', ip: '10.0.2.40', status: 'Success' },
  { id: 8, time: 'Aug 18 08:10', user: 'Mason Price', action: 'Config Change', hospital: 'Eastview Hospital', ip: '172.16.4.19', status: 'Success' },
  { id: 9, time: 'Aug 18 07:55', user: 'Isla Ward', action: 'Login', hospital: 'Southgate Care', ip: '10.0.5.51', status: 'Failed' },
  { id: 10, time: 'Aug 18 07:41', user: 'Ethan Cole', action: 'Update', hospital: 'Westend Health', ip: '10.0.7.12', status: 'Success' },
])

const filtered = computed(() =>
  logs.value.filter(l => {
    const q = search.value.toLowerCase()
    const match = !q || l.user.toLowerCase().includes(q) || l.action.toLowerCase().includes(q) || l.hospital.toLowerCase().includes(q) || l.ip.includes(q)
    const a = !filterAction.value || l.action === filterAction.value
    return match && a
  })
)
const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedLogs = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const actionClass = (a) => ({
  'Login': 'badge-info',
  'Create': 'badge-success',
  'Update': 'badge-primary',
  'Delete': 'badge-danger',
  'Export': 'badge-warning',
  'Config Change': 'badge-purple',
}[a] || 'badge-muted')

const initials = (name) => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
</script>

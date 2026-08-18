<template>
  <div class="page">
    <!-- Header -->
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Patients</h1>
        <p class="page-subtitle">Manage patient records, admissions and history.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-download"></i> Export</button>
        <button class="btn btn-primary"><i class="bi bi-person-plus"></i> Add Patient</button>
      </div>
    </div>

    <!-- Stat strip -->
    <div class="stat-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--primary)"><i class="bi bi-people-fill"></i></div>
        <div class="stat-body">
          <span class="stat-value">1,284</span>
          <span class="stat-label">Total Patients</span>
          <span class="stat-change up"><i class="bi bi-arrow-up"></i> 12%</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--success)"><i class="bi bi-person-check"></i></div>
        <div class="stat-body">
          <span class="stat-value">86</span>
          <span class="stat-label">Active Today</span>
          <span class="stat-change up"><i class="bi bi-arrow-up"></i> 5%</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--warning)"><i class="bi bi-hourglass-split"></i></div>
        <div class="stat-body">
          <span class="stat-value">23</span>
          <span class="stat-label">Pending Admission</span>
          <span class="stat-change down"><i class="bi bi-arrow-down"></i> 3%</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background:var(--purple)"><i class="bi bi-gender-ambiguous"></i></div>
        <div class="stat-body">
          <span class="stat-value">52 / 48</span>
          <span class="stat-label">M / F Ratio</span>
        </div>
      </div>
    </div>

    <!-- Toolbar -->
    <div class="toolbar">
      <div class="search-bar">
        <i class="bi bi-search"></i>
        <input class="form-control" type="search" placeholder="Search by name, ID or phone..." v-model="search" @input="currentPage = 1" />
      </div>
      <select class="form-select" v-model="filterStatus" @change="currentPage = 1">
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Admitted">Admitted</option>
        <option value="Discharged">Discharged</option>
        <option value="Pending">Pending</option>
      </select>
      <select class="form-select" v-model="filterDept" @change="currentPage = 1">
        <option value="">All Departments</option>
        <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
      </select>
    </div>

    <!-- Table -->
    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Patient</th>
              <th>ID</th>
              <th>Age / Gender</th>
              <th>Department</th>
              <th>Contact</th>
              <th>Status</th>
              <th>Last Visit</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in pagedPatients" :key="p.id">
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar">{{ initials(p.name) }}</div>
                  <div>
                    <div class="name">{{ p.name }}</div>
                    <div class="meta">{{ p.blood }} &middot; {{ p.condition }}</div>
                  </div>
                </div>
              </td>
              <td data-label="ID"><span class="muted">#{{ p.id }}</span></td>
              <td data-label="Age / Gender">{{ p.age }} &middot; {{ p.gender }}</td>
              <td data-label="Department">{{ p.department }}</td>
              <td data-label="Contact"><span class="muted">{{ p.phone }}</span></td>
              <td data-label="Status"><span class="badge" :class="statusClass(p.status)">{{ p.status }}</span></td>
              <td data-label="Last Visit"><span class="muted">{{ p.lastVisit }}</span></td>
              <td data-label="Actions">
                <div class="row-actions" style="justify-content:flex-end">
                  <button class="btn btn-ghost btn-sm" title="View"><i class="bi bi-eye"></i></button>
                  <button class="btn btn-ghost btn-sm" title="Edit"><i class="bi bi-pencil"></i></button>
                  <button class="btn btn-ghost btn-sm" title="More"><i class="bi bi-three-dots"></i></button>
                </div>
              </td>
            </tr>
            <tr v-if="pagedPatients.length === 0">
              <td colspan="8">
                <div class="empty-state">
                  <i class="bi bi-people"></i>
                  <h4>No patients found</h4>
                  <p>Try adjusting your search or filters.</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div class="card-pad flex items-center" style="border-top:1px solid var(--border)">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} patients</span>
        <div class="pagination">
          <button class="page-btn" :disabled="currentPage === 1" @click="currentPage--"><i class="bi bi-chevron-left"></i></button>
          <button
            v-for="p in totalPages"
            :key="p"
            class="page-btn"
            :class="{ active: p === currentPage }"
            @click="currentPage = p"
          >{{ p }}</button>
          <button class="page-btn" :disabled="currentPage === totalPages" @click="currentPage++"><i class="bi bi-chevron-right"></i></button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const departments = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Radiology', 'Oncology']
const search = ref('')
const filterStatus = ref('')
const filterDept = ref('')
const currentPage = ref(1)
const perPage = 6

const patients = ref([
  { id: 10241, name: 'Sarah Johnson', age: 34, gender: 'F', blood: 'O+', condition: 'Hypertension', department: 'Cardiology', phone: '+1 555 0142', status: 'Active', lastVisit: '2 days ago' },
  { id: 10242, name: 'Michael Chen', age: 58, gender: 'M', blood: 'A+', condition: 'Stroke rehab', department: 'Neurology', phone: '+1 555 0188', status: 'Admitted', lastVisit: 'Today' },
  { id: 10243, name: 'Emily Davis', age: 27, gender: 'F', blood: 'B-', condition: 'Routine check', department: 'Pediatrics', phone: '+1 555 0199', status: 'Discharged', lastVisit: '1 week ago' },
  { id: 10244, name: 'Robert Wilson', age: 45, gender: 'M', blood: 'AB+', condition: 'Fracture', department: 'Orthopedics', phone: '+1 555 0177', status: 'Pending', lastVisit: '3 days ago' },
  { id: 10245, name: 'Amanda Lee', age: 39, gender: 'F', blood: 'O-', condition: 'Pregnancy', department: 'Pediatrics', phone: '+1 555 0166', status: 'Active', lastVisit: 'Yesterday' },
  { id: 10246, name: 'David Brown', age: 62, gender: 'M', blood: 'A-', condition: 'Tumor scan', department: 'Oncology', phone: '+1 555 0155', status: 'Admitted', lastVisit: 'Today' },
  { id: 10247, name: 'Jessica Taylor', age: 31, gender: 'F', blood: 'B+', condition: 'Migraine', department: 'Neurology', phone: '+1 555 0144', status: 'Discharged', lastVisit: '5 days ago' },
  { id: 10248, name: 'James Anderson', age: 50, gender: 'M', blood: 'O+', condition: 'Chest pain', department: 'Cardiology', phone: '+1 555 0133', status: 'Active', lastVisit: '2 days ago' },
  { id: 10249, name: 'Olivia Martin', age: 8, gender: 'F', blood: 'A+', condition: 'Fever', department: 'Pediatrics', phone: '+1 555 0122', status: 'Pending', lastVisit: '4 days ago' },
  { id: 10250, name: 'William Thomas', age: 41, gender: 'M', blood: 'AB-', condition: 'X-ray', department: 'Radiology', phone: '+1 555 0111', status: 'Discharged', lastVisit: '1 week ago' },
])

const filtered = computed(() => {
  return patients.value.filter(p => {
    const q = search.value.toLowerCase()
    const matchSearch = !q || p.name.toLowerCase().includes(q) || String(p.id).includes(q) || p.phone.includes(q)
    const matchStatus = !filterStatus.value || p.status === filterStatus.value
    const matchDept = !filterDept.value || p.department === filterDept.value
    return matchSearch && matchStatus && matchDept
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedPatients = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const statusClass = (s) => ({
  Active: 'badge-success',
  Admitted: 'badge-info',
  Discharged: 'badge-muted',
  Pending: 'badge-warning',
}[s] || 'badge-muted')

const initials = (name) => name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase()
</script>

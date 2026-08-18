<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Hospital Settings</h1>
        <p class="page-subtitle">Manage hospitals, branches and their configurations.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary"><i class="bi bi-plus-circle"></i> Add Hospital</button>
      </div>
    </div>

    <div class="toolbar">
      <div class="search-bar">
        <i class="bi bi-search"></i>
        <input class="form-control" type="search" placeholder="Search hospitals..." v-model="search" />
      </div>
      <select class="form-select" v-model="filterStatus">
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Suspended">Suspended</option>
      </select>
    </div>

    <div class="grid grid-2">
      <div class="card card-hover card-pad" v-for="h in filtered" :key="h.id">
        <div class="flex items-center gap-3" style="margin-bottom:0.85rem">
          <div class="hospital-icon"><i class="bi bi-hospital"></i></div>
          <div style="min-width:0">
            <div class="strong" style="font-size:1.05rem">{{ h.name }}</div>
            <div class="muted" style="font-size:0.78rem">{{ h.location }}</div>
          </div>
          <span class="badge" :class="h.status === 'Active' ? 'badge-success' : 'badge-danger'" style="margin-left:auto">{{ h.status }}</span>
        </div>
        <div class="hospital-meta">
          <div><i class="bi bi-people"></i> {{ h.users }} users</div>
          <div><i class="bi bi-bed"></i> {{ h.beds }} beds</div>
          <div><i class="bi bi-activity"></i> {{ h.load }}% load</div>
        </div>
        <div class="row-actions mt-3">
          <button class="btn btn-ghost btn-sm flex-1"><i class="bi bi-eye"></i> View</button>
          <button class="btn btn-outline btn-sm flex-1"><i class="bi bi-pencil"></i> Edit</button>
          <button class="btn btn-ghost btn-sm flex-1 text-danger"><i class="bi bi-power"></i> {{ h.status === 'Active' ? 'Suspend' : 'Activate' }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const search = ref('')
const filterStatus = ref('')

const hospitals = ref([
  { id: 1, name: 'Central Medical', location: 'Downtown', users: 1240, beds: 320, load: 78, status: 'Active' },
  { id: 2, name: 'Northside Clinic', location: 'North District', users: 640, beds: 120, load: 54, status: 'Active' },
  { id: 3, name: 'Eastview Hospital', location: 'East End', users: 980, beds: 240, load: 88, status: 'Active' },
  { id: 4, name: 'Southgate Care', location: 'South Gate', users: 410, beds: 90, load: 41, status: 'Suspended' },
  { id: 5, name: 'Westend Health', location: 'West End', users: 720, beds: 160, load: 63, status: 'Active' },
  { id: 6, name: 'Riverside Medical', location: 'Riverside', users: 530, beds: 110, load: 49, status: 'Active' },
])

const filtered = computed(() =>
  hospitals.value.filter(h => {
    const q = search.value.toLowerCase()
    const match = !q || h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q)
    const s = !filterStatus.value || h.status === filterStatus.value
    return match && s
  })
)
</script>

<style scoped>
.hospital-icon {
  width: 46px; height: 46px; min-width: 46px; border-radius: 13px;
  display: flex; align-items: center; justify-content: center;
  background: var(--primary); color: #fff; font-size: 1.3rem;
}
.hospital-meta {
  display: flex; gap: 1rem; flex-wrap: wrap;
  font-size: 0.8rem; color: var(--text-muted);
  padding: 0.4rem 0; border-top: 1px solid var(--border);
}
.hospital-meta i { color: var(--primary); margin-right: 0.35rem; }
.text-danger { color: var(--danger); }
.flex-1 { flex: 1; }
</style>

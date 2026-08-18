<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Permissions</h1>
        <p class="page-subtitle">Role-based access control matrix.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-arrow-counterclockwise"></i> Reset</button>
        <button class="btn btn-primary"><i class="bi bi-check2-circle"></i> Save Changes</button>
      </div>
    </div>

    <div class="card">
      <div class="card-head">
        <div>
          <h3>Access Matrix</h3>
          <span class="sub">Toggle permissions per role</span>
        </div>
        <div class="search-bar" style="max-width:260px">
          <i class="bi bi-search"></i>
          <input class="form-control" type="search" placeholder="Filter permission..." v-model="search" />
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th style="position:sticky;left:0;background:var(--surface-2);z-index:2">Module / Permission</th>
              <th v-for="role in roles" :key="role" class="text-center">{{ role }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="group in filteredMatrix" :key="group.module">
              <tr class="group-row">
                <td :colspan="roles.length + 1" class="group-cell">
                  <i class="bi" :class="group.icon"></i> {{ group.module }}
                </td>
              </tr>
              <tr v-for="perm in group.permissions" :key="group.module + perm.key">
                <td class="perm-cell">
                  <div class="cell-user">
                    <i class="bi bi-dot" style="color:var(--primary)"></i>
                    <div>
                      <div class="name" style="font-size:0.85rem">{{ perm.label }}</div>
                      <div class="meta">{{ perm.key }}</div>
                    </div>
                  </div>
                </td>
                <td v-for="role in roles" :key="role" class="text-center">
                  <label class="switch">
                    <input type="checkbox" :checked="matrix[group.module][perm.key][role]" @change="toggle(group.module, perm.key, role)" />
                    <span class="slider"></span>
                  </label>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'

const roles = ['Administrator', 'Doctor', 'Nurse', 'Receptionist', 'Lab']
const search = ref('')

const rawMatrix = [
  { module: 'Dashboard', icon: 'bi bi-house', permissions: [
    { key: 'view', label: 'View dashboard' },
    { key: 'export', label: 'Export reports' },
  ]},
  { module: 'Patients', icon: 'bi bi-people', permissions: [
    { key: 'view', label: 'View patients' },
    { key: 'create', label: 'Register patient' },
    { key: 'edit', label: 'Edit records' },
    { key: 'delete', label: 'Delete patient' },
  ]},
  { module: 'Appointments', icon: 'bi bi-calendar', permissions: [
    { key: 'view', label: 'View appointments' },
    { key: 'schedule', label: 'Schedule appointment' },
    { key: 'cancel', label: 'Cancel appointment' },
  ]},
  { module: 'Pharmacy', icon: 'bi bi-capsule', permissions: [
    { key: 'view', label: 'View inventory' },
    { key: 'dispense', label: 'Dispense medicine' },
    { key: 'manage', label: 'Manage stock' },
  ]},
  { module: 'Laboratory', icon: 'bi bi-flask', permissions: [
    { key: 'view', label: 'View requests' },
    { key: 'results', label: 'Enter results' },
  ]},
  { module: 'Billing', icon: 'bi bi-receipt', permissions: [
    { key: 'view', label: 'View invoices' },
    { key: 'create', label: 'Create invoice' },
    { key: 'refund', label: 'Issue refund' },
  ]},
  { module: 'Settings', icon: 'bi bi-gear', permissions: [
    { key: 'view', label: 'View settings' },
    { key: 'manage', label: 'Manage system' },
  ]},
]

const matrix = reactive({})
rawMatrix.forEach(g => {
  matrix[g.module] = {}
  g.permissions.forEach(p => {
    matrix[g.module][p.key] = {}
    roles.forEach(r => {
      // Sensible defaults
      const admin = r === 'Administrator'
      const map = {
        Administrator: true,
        Doctor: ['Patients', 'Appointments', 'Laboratory'].includes(g.module),
        Nurse: g.module === 'Patients' || g.module === 'Dashboard',
        Receptionist: ['Dashboard', 'Patients', 'Appointments'].includes(g.module),
        Lab: g.module === 'Laboratory' || g.module === 'Dashboard',
      }
      matrix[g.module][p.key][r] = typeof map[r] === 'boolean' ? map[r] : (p.key === 'view' ? !!map[r] : false)
      if (admin) matrix[g.module][p.key][r] = true
    })
  })
})

const filteredMatrix = computed(() => {
  const q = search.value.toLowerCase()
  if (!q) return rawMatrix
  return rawMatrix
    .map(g => ({
      ...g,
      permissions: g.permissions.filter(p => p.label.toLowerCase().includes(q) || p.key.includes(q) || g.module.toLowerCase().includes(q)),
    }))
    .filter(g => g.permissions.length)
})

const toggle = (module, key, role) => {
  matrix[module][key][role] = !matrix[module][key][role]
}
</script>

<style scoped>
.group-row td { background: var(--surface-2); }
.group-cell {
  font-weight: 700; color: var(--text-strong); font-size: 0.85rem;
  padding: 0.7rem 1.1rem !important;
}
.group-cell i { color: var(--primary); margin-right: 0.4rem; }
.perm-cell { padding-left: 1.6rem !important; }
</style>

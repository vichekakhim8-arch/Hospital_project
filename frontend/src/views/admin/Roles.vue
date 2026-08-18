<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Roles</h1>
        <p class="page-subtitle">Define roles and the permissions attached to each.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary"><i class="bi bi-shield-plus"></i> New Role</button>
      </div>
    </div>

    <div class="grid grid-3">
      <div class="card card-hover card-pad" v-for="r in roles" :key="r.name">
        <div class="flex items-center gap-3" style="margin-bottom:1rem">
          <div class="role-icon" :style="{ background: r.color }"><i :class="r.icon"></i></div>
          <div style="min-width:0">
            <div class="strong" style="font-size:1.05rem">{{ r.name }}</div>
            <div class="muted" style="font-size:0.78rem">{{ r.users }} users</div>
          </div>
          <span class="badge" :class="r.system ? 'badge-muted' : 'badge-success'" style="margin-left:auto">{{ r.system ? 'System' : 'Custom' }}</span>
        </div>

        <p class="muted" style="font-size:0.82rem;margin:0 0 0.85rem">{{ r.description }}</p>

        <div class="muted" style="font-size:0.72rem;text-transform:uppercase;letter-spacing:0.5px;margin-bottom:0.4rem">Permissions</div>
        <div class="tags">
          <span class="perm-tag" v-for="p in r.permissions" :key="p">{{ p }}</span>
          <span class="perm-tag more" v-if="r.permissions.length > 6">+{{ r.permissions.length - 6 }} more</span>
        </div>

        <div class="row-actions mt-3">
          <button class="btn btn-ghost btn-sm flex-1"><i class="bi bi-eye"></i> View</button>
          <button class="btn btn-outline btn-sm flex-1" :disabled="r.system"><i class="bi bi-pencil"></i> Edit</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const roles = ref([
  { name: 'Administrator', users: 4, system: true, color: 'var(--purple)', icon: 'bi bi-shield-fill-check',
    description: 'Full access to all modules, settings and user management.',
    permissions: ['dashboard', 'patients', 'doctors', 'departments', 'users', 'roles', 'permissions', 'settings', 'billing', 'reports'] },
  { name: 'Doctor', users: 48, system: true, color: 'var(--primary)', icon: 'bi bi-person-badge',
    description: 'Manages patients, records, prescriptions and appointments.',
    permissions: ['dashboard', 'patients', 'appointments', 'records', 'prescriptions', 'lab'] },
  { name: 'Nurse', users: 86, system: true, color: 'var(--info)', icon: 'bi bi-heart-pulse',
    description: 'Vitals, patient care and medication administration.',
    permissions: ['dashboard', 'patients', 'vitals', 'medication'] },
  { name: 'Receptionist', users: 12, system: true, color: 'var(--success)', icon: 'bi bi-reception-3',
    description: 'Appointment scheduling, registration and queue.',
    permissions: ['dashboard', 'patients', 'appointments', 'queue'] },
  { name: 'Lab Technician', users: 9, system: true, color: 'var(--warning)', icon: 'bi bi-flask',
    description: 'Manages lab requests, tests and results.',
    permissions: ['dashboard', 'lab', 'results', 'patients'] },
  { name: 'Billing Officer', users: 6, system: false, color: 'var(--danger)', icon: 'bi bi-cash-coin',
    description: 'Invoices, payments and financial reports.',
    permissions: ['dashboard', 'billing', 'reports', 'insurance'] },
])
</script>

<style scoped>
.role-icon {
  width: 46px; height: 46px; min-width: 46px; border-radius: 13px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.3rem; box-shadow: 0 6px 16px rgba(0,0,0,0.12);
}
.tags { display: flex; flex-wrap: wrap; gap: 0.35rem; }
.perm-tag {
  font-size: 0.7rem; font-weight: 600; padding: 0.22rem 0.55rem; border-radius: 50px;
  background: var(--primary-soft); color: var(--primary);
}
.perm-tag.more { background: var(--gray-100); color: var(--text-muted); }
.flex-1 { flex: 1; }
</style>

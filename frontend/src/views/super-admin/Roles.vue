<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Roles</h1>
        <p class="page-subtitle">Platform-wide roles and their permission sets.</p>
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
  { name: 'Super Admin', users: 3, system: true, color: 'var(--purple)', icon: 'bi bi-shield-fill-check',
    description: 'Unrestricted access to all hospitals, settings and system controls.',
    permissions: ['all', 'hospitals', 'users', 'roles', 'permissions', 'system', 'backup', 'audit', 'settings'] },
  { name: 'Administrator', users: 24, system: true, color: 'var(--primary)', icon: 'bi bi-person-badge',
    description: 'Manages a single hospital and its staff and configuration.',
    permissions: ['dashboard', 'patients', 'doctors', 'departments', 'users', 'roles', 'settings', 'billing'] },
  { name: 'Doctor', users: 412, system: true, color: 'var(--info)', icon: 'bi bi-heart-pulse',
    description: 'Manages patients, records, prescriptions and appointments.',
    permissions: ['dashboard', 'patients', 'appointments', 'records', 'prescriptions', 'lab'] },
  { name: 'Nurse', users: 980, system: true, color: 'var(--success)', icon: 'bi bi-band-aid',
    description: 'Vitals, patient care and medication administration.',
    permissions: ['dashboard', 'patients', 'vitals', 'medication'] },
  { name: 'Receptionist', users: 86, system: true, color: 'var(--warning)', icon: 'bi bi-reception-3',
    description: 'Appointment scheduling, registration and queue.',
    permissions: ['dashboard', 'patients', 'appointments', 'queue'] },
  { name: 'Platform Auditor', users: 2, system: false, color: 'var(--danger)', icon: 'bi bi-clipboard-data',
    description: 'Read-only access to audit logs across all hospitals.',
    permissions: ['dashboard', 'audit', 'reports'] },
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

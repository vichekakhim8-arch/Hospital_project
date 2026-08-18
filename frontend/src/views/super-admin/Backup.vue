<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Backup & Restore</h1>
        <p class="page-subtitle">Manage platform data backups and disaster recovery.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary"><i class="bi bi-cloud-arrow-up"></i> Create Backup</button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-circle"></i></div><div class="stat-body"><span class="stat-value">24</span><span class="stat-label">Backups</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-hdd"></i></div><div class="stat-body"><span class="stat-value">1.8 TB</span><span class="stat-label">Stored</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-clock-history"></i></div><div class="stat-body"><span class="stat-value">6h</span><span class="stat-label">Last Run</span></div></div>
    </div>

    <div class="card card-pad mb-3">
      <div class="card-head" style="padding:0 0 1rem;border:none"><h3>Schedule</h3></div>
      <div class="grid grid-2">
        <div class="form-group">
          <label class="form-label">Frequency</label>
          <select class="form-control form-select"><option>Hourly</option><option selected>Daily</option><option>Weekly</option></select>
        </div>
        <div class="form-group">
          <label class="form-label">Retention</label>
          <select class="form-control form-select"><option>7 days</option><option selected>30 days</option><option>90 days</option></select>
        </div>
      </div>
      <label class="toggle-row">
        <div><div class="strong">Automatic Backups</div><div class="muted" style="font-size:0.8rem">Run scheduled backups automatically</div></div>
        <label class="switch"><input type="checkbox" v-model="autoBackup" /><span class="slider"></span></label>
      </label>
      <label class="toggle-row">
        <div><div class="strong">Offsite Replication</div><div class="muted" style="font-size:0.8rem">Mirror backups to a secondary region</div></div>
        <label class="switch"><input type="checkbox" v-model="offsite" /><span class="slider"></span></label>
      </label>
    </div>

    <div class="card">
      <div class="card-head">
        <div><h3>Backup History</h3><span class="sub">Most recent first</span></div>
      </div>
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>ID</th><th>Created</th><th>Size</th><th>Type</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
          <tbody>
            <tr v-for="b in backups" :key="b.id">
              <td data-label="ID"><span class="muted">#{{ b.id }}</span></td>
              <td data-label="Created">{{ b.created }}</td>
              <td data-label="Size">{{ b.size }}</td>
              <td data-label="Type"><span class="badge" :class="b.type === 'Full' ? 'badge-primary' : 'badge-muted'">{{ b.type }}</span></td>
              <td data-label="Status"><span class="badge" :class="b.status === 'Complete' ? 'badge-success' : 'badge-warning'">{{ b.status }}</span></td>
              <td data-label="Actions">
                <div class="row-actions" style="justify-content:flex-end">
                  <button class="btn btn-ghost btn-sm" title="Restore"><i class="bi bi-arrow-counterclockwise"></i></button>
                  <button class="btn btn-ghost btn-sm" title="Download"><i class="bi bi-download"></i></button>
                  <button class="btn btn-ghost btn-sm text-danger" title="Delete"><i class="bi bi-trash"></i></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const autoBackup = ref(true)
const offsite = ref(true)

const backups = ref([
  { id: 1024, created: 'Aug 18 06:00', size: '78 GB', type: 'Full', status: 'Complete' },
  { id: 1023, created: 'Aug 17 06:00', size: '74 GB', type: 'Full', status: 'Complete' },
  { id: 1022, created: 'Aug 16 06:00', size: '12 GB', type: 'Incremental', status: 'Complete' },
  { id: 1021, created: 'Aug 15 06:00', size: '71 GB', type: 'Full', status: 'Complete' },
  { id: 1020, created: 'Aug 14 06:00', size: '9 GB', type: 'Incremental', status: 'Complete' },
])
</script>

<style scoped>
.text-danger { color: var(--danger); }
.mb-3 { margin-bottom: 1rem; }
</style>

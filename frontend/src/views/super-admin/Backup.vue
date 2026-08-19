<template>
  <div class="page">
    <PageHeader title="Backup & Restore" subtitle="Manage platform data backups and disaster recovery.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="createBackup" :disabled="creating">
          <span v-if="creating" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-cloud-arrow-up" aria-hidden="true"></i>
          Create Backup
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="super-admin-backup-card-order" />

    <div class="card card-pad mb-3">
      <div class="card-head">
        <div><h3>Schedule</h3><span class="sub">Backup frequency and retention</span></div>
      </div>
      <div class="grid grid-2">
        <div class="form-group">
          <label class="form-label" for="b-freq">Frequency</label>
          <select id="b-freq" class="form-control form-select" v-model="schedule.frequency"><option>Hourly</option><option>Daily</option><option>Weekly</option></select>
        </div>
        <div class="form-group">
          <label class="form-label" for="b-retention">Retention</label>
          <select id="b-retention" class="form-control form-select" v-model="schedule.retention"><option>7 days</option><option>30 days</option><option>90 days</option></select>
        </div>
      </div>
      <label class="toggle-row">
        <div><div class="strong">Automatic Backups</div><div class="muted toggle-desc">Run scheduled backups automatically</div></div>
        <label class="switch"><input type="checkbox" v-model="autoBackup" aria-label="Automatic Backups" /><span class="slider"></span></label>
      </label>
      <label class="toggle-row">
        <div><div class="strong">Offsite Replication</div><div class="muted toggle-desc">Mirror backups to a secondary region</div></div>
        <label class="switch"><input type="checkbox" v-model="offsite" aria-label="Offsite Replication" /><span class="slider"></span></label>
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
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-arrow-counterclockwise" label="Restore backup" @click="openRestore(b)" />
                  <IconButton icon="bi bi-download" label="Download backup" @click="downloadBackup(b)" />
                  <IconButton icon="bi bi-trash" label="Delete backup" tone="danger" @click="openDelete(b)" />
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <ConfirmDialog
      v-model="showRestore"
      title="Restore backup?"
      :message="`Restoring backup #${restoreTarget?.id || ''} will replace current platform data. This action cannot be undone.`"
      confirm-text="Restore"
      tone="warning"
      icon="bi bi-arrow-counterclockwise"
      @confirm="confirmRestore"
    />

    <ConfirmDialog
      v-model="showDelete"
      title="Delete backup?"
      :message="`This will permanently delete backup #${deleteTarget?.id || ''} created ${deleteTarget?.created || ''}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import IconButton from '../../components/common/IconButton.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()

const creating = ref(false)
const showRestore = ref(false)
const showDelete = ref(false)
const restoreTarget = ref(null)
const deleteTarget = ref(null)

const schedule = reactive({ frequency: 'Daily', retention: '30 days' })
const autoBackup = ref(true)
const offsite = ref(true)

const backups = ref([
  { id: 1024, created: 'Aug 18 06:00', size: '78 GB', type: 'Full', status: 'Complete' },
  { id: 1023, created: 'Aug 17 06:00', size: '74 GB', type: 'Full', status: 'Complete' },
  { id: 1022, created: 'Aug 16 06:00', size: '12 GB', type: 'Incremental', status: 'Complete' },
  { id: 1021, created: 'Aug 15 06:00', size: '71 GB', type: 'Full', status: 'Complete' },
  { id: 1020, created: 'Aug 14 06:00', size: '9 GB', type: 'Incremental', status: 'Complete' },
])

const metricCards = computed(() => [
  { id: 'backups', label: 'Backups', value: backups.value.length, icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'stored', label: 'Stored', value: '1.8 TB', icon: 'bi bi-hdd', color: 'var(--primary)' },
  { id: 'last-run', label: 'Last Run', value: '6h', icon: 'bi bi-clock-history', color: 'var(--warning)' },
])

function createBackup() {
  if (creating.value) return
  creating.value = true
  setTimeout(() => {
    const id = Math.max(0, ...backups.value.map((x) => x.id)) + 1
    backups.value.unshift({ id, created: 'Just now', size: '~75 GB', type: 'Full', status: 'Complete' })
    toast.success('Backup created successfully')
    creating.value = false
  }, 700)
}

function openRestore(b) {
  restoreTarget.value = b
  showRestore.value = true
}

function confirmRestore() {
  toast.success(`Backup #${restoreTarget.value.id} restored`)
  showRestore.value = false
  restoreTarget.value = null
}

function downloadBackup(b) {
  toast.info(`Downloading backup #${b.id}…`)
}

function openDelete(b) {
  deleteTarget.value = b
  showDelete.value = true
}

function confirmDelete() {
  backups.value = backups.value.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Backup #${deleteTarget.value.id} deleted`)
  showDelete.value = false
  deleteTarget.value = null
}
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.mb-3 { margin-bottom: 1rem; }

.toggle-row {
  display: flex; align-items: center; justify-content: space-between; gap: 1rem;
  padding: 0.85rem 0; border-bottom: 1px solid var(--border);
}
.toggle-row:last-of-type { border-bottom: none; }
.toggle-desc { font-size: 13px; }
</style>

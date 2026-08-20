<template>
  <div class="page">
    <PageHeader title="Backup & Restore" subtitle="Data backups and disaster recovery." />

    <div class="card card-pad">
      <div class="card-head">
        <div>
          <h3>Database Backup</h3>
          <span class="sub">Backups are managed manually via phpMyAdmin</span>
        </div>
      </div>
      <div class="backup-note">
        <i class="bi bi-database-check" aria-hidden="true"></i>
        <div>
          <p>
            This platform stores all of its data in the MySQL database
            <code>{{ dbName }}</code>. The recommended way to create a backup is to
            export the database from phpMyAdmin:
          </p>
          <ol class="steps">
            <li>Open <a href="http://localhost/phpmyadmin" target="_blank" rel="noopener">phpMyAdmin</a> in your browser (via XAMPP).</li>
            <li>Select the <code>{{ dbName }}</code> database from the left-hand panel.</li>
            <li>Open the <strong>Export</strong> tab.</li>
            <li>Choose <strong>Quick</strong> method and <strong>SQL</strong> format.</li>
            <li>Click <strong>Go</strong> to download the <code>.sql</code> file.</li>
          </ol>
          <p class="muted">To restore, select the database, open the <strong>Import</strong> tab, choose your <code>.sql</code> file and click <strong>Go</strong>.</p>
        </div>
      </div>
    </div>

    <div class="card card-pad mt-3">
      <div class="card-head">
        <div>
          <h3>Best Practices</h3>
          <span class="sub">Keep your data safe</span>
        </div>
      </div>
      <div class="grid grid-3">
        <div class="health-item"><i class="bi bi-calendar-check" style="color:var(--success)" aria-hidden="true"></i><div><div class="strong">Weekly Backups</div><div class="muted">Export the database at least once a week</div></div></div>
        <div class="health-item"><i class="bi bi-folder2" style="color:var(--primary)" aria-hidden="true"></i><div><div class="strong">Keep Copies</div><div class="muted">Store backups in a separate location</div></div></div>
        <div class="health-item"><i class="bi bi-shield-check" style="color:var(--warning)" aria-hidden="true"></i><div><div class="strong">Test Restores</div><div class="muted">Verify a backup by restoring it on a test copy</div></div></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import PageHeader from '../../components/common/PageHeader.vue'

const dbName = 'hospital_db'
</script>

<style scoped>
.backup-note {
  display: flex;
  gap: 1rem;
  align-items: flex-start;
  padding: 1.25rem 0 0.25rem;
}
.backup-note > i {
  font-size: 1.6rem;
  color: var(--success);
  margin-top: 2px;
}
.backup-note p {
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text-secondary);
  margin: 0 0 0.6rem;
}
.steps {
  padding-left: 1.2rem;
  margin: 0 0 0.6rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 13.5px;
  color: var(--text-secondary);
  line-height: 1.5;
}
code {
  background: var(--gray-100);
  padding: 1px 6px;
  border-radius: 6px;
  font-size: 12.5px;
  color: var(--text-strong);
}
.health-item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.6rem 0;
}
.health-item i { font-size: 1.3rem; }
.health-item .muted { font-size: 12.5px; }
</style>
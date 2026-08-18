<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading"><h1 class="page-title">Laboratory</h1><p class="page-subtitle">Test requests and results management.</p></div>
      <div class="page-actions"><button class="btn btn-primary"><i class="bi bi-flask"></i> New Request</button></div>
    </div>
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-clipboard-data"></i></div><div class="stat-body"><span class="stat-value">64</span><span class="stat-label">Requests</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-hourglass-split"></i></div><div class="stat-body"><span class="stat-value">12</span><span class="stat-label">In Progress</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-all"></i></div><div class="stat-body"><span class="stat-value">48</span><span class="stat-label">Completed</span></div></div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Patient</th><th>Test</th><th>Requested By</th><th>Date</th><th>Result</th><th class="text-right">Actions</th></tr></thead>
          <tbody>
            <tr v-for="l in labs" :key="l.id">
              <td data-label="Patient"><div class="cell-user"><div class="avatar sm">{{ ini(l.patient) }}</div><div class="name">{{ l.patient }}</div></div></td>
              <td data-label="Test">{{ l.test }}</td>
              <td data-label="Requested By">{{ l.by }}</td>
              <td data-label="Date"><span class="muted">{{ l.date }}</span></td>
              <td data-label="Result"><span class="badge" :class="l.result==='Ready'?'badge-success':l.result==='Pending'?'badge-warning':'badge-info'">{{ l.result }}</span></td>
              <td data-label="Actions"><div class="row-actions" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm"><i class="bi bi-eye"></i></button><button class="btn btn-ghost btn-sm"><i class="bi bi-upload"></i></button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const labs = ref([
  { id:1, patient:'Emily Davis', test:'Complete Blood Count', by:'Dr. Lucy Smith', date:'Aug 17', result:'Ready' },
  { id:2, patient:'Michael Chen', test:'MRI Brain', by:'Dr. Maria Garcia', date:'Aug 17', result:'Pending' },
  { id:3, patient:'Robert Wilson', test:'X-Ray Femur', by:'Dr. Ahmed Khan', date:'Aug 16', result:'In Progress' },
  { id:4, patient:'Sarah Johnson', test:'Lipid Profile', by:'Dr. John Doe', date:'Aug 16', result:'Ready' },
  { id:5, patient:'David Brown', test:'Biopsy', by:'Dr. Nina Patel', date:'Aug 15', result:'Pending' },
])
const ini = (n) => n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()
</script>

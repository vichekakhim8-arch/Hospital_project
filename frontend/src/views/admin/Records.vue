<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading"><h1 class="page-title">Medical Records</h1><p class="page-subtitle">Patient histories, diagnoses and notes.</p></div>
      <div class="page-actions"><button class="btn btn-primary"><i class="bi bi-file-earmark-plus"></i> New Record</button></div>
    </div>
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-file-medical"></i></div><div class="stat-body"><span class="stat-value">3,420</span><span class="stat-label">Total Records</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-journal-check"></i></div><div class="stat-body"><span class="stat-value">142</span><span class="stat-label">This Month</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-lock"></i></div><div class="stat-body"><span class="stat-value">98%</span><span class="stat-label">Encrypted</span></div></div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Patient</th><th>Diagnosis</th><th>Doctor</th><th>Date</th><th>Type</th><th class="text-right">Actions</th></tr></thead>
          <tbody>
            <tr v-for="r in records" :key="r.id">
              <td data-label="Patient"><div class="cell-user"><div class="avatar sm">{{ ini(r.patient) }}</div><div class="name">{{ r.patient }}</div></div></td>
              <td data-label="Diagnosis">{{ r.diagnosis }}</td>
              <td data-label="Doctor">{{ r.doctor }}</td>
              <td data-label="Date"><span class="muted">{{ r.date }}</span></td>
              <td data-label="Type"><span class="badge" :class="r.type==='Emergency'?'badge-danger':r.type==='Surgery'?'badge-purple':'badge-info'">{{ r.type }}</span></td>
              <td data-label="Actions"><div class="row-actions" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm"><i class="bi bi-eye"></i></button><button class="btn btn-ghost btn-sm"><i class="bi bi-download"></i></button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const records = ref([
  { id:1, patient:'Sarah Johnson', diagnosis:'Hypertension', doctor:'Dr. John Doe', date:'Aug 16', type:'Consultation' },
  { id:2, patient:'Michael Chen', diagnosis:'Ischemic Stroke', doctor:'Dr. Maria Garcia', date:'Aug 15', type:'Emergency' },
  { id:3, patient:'Robert Wilson', diagnosis:'Femur Fracture', doctor:'Dr. Ahmed Khan', date:'Aug 14', type:'Surgery' },
  { id:4, patient:'Emily Davis', diagnosis:'Type 1 Diabetes', doctor:'Dr. Lucy Smith', date:'Aug 12', type:'Consultation' },
  { id:5, patient:'David Brown', diagnosis:'Lung Tumor', doctor:'Dr. Nina Patel', date:'Aug 11', type:'Surgery' },
])
const ini = (n) => n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()
</script>

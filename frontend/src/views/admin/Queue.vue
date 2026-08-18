<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading"><h1 class="page-title">Queue</h1><p class="page-subtitle">Live patient flow and token management.</p></div>
      <div class="page-actions"><button class="btn btn-primary"><i class="bi bi-ticket-detailed"></i> Generate Token</button></div>
    </div>
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-people"></i></div><div class="stat-body"><span class="stat-value">32</span><span class="stat-label">Waiting</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-person-check"></i></div><div class="stat-body"><span class="stat-value">14</span><span class="stat-label">Served</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-stopwatch"></i></div><div class="stat-body"><span class="stat-value">12m</span><span class="stat-label">Avg. Wait</span></div></div>
    </div>
    <div class="grid grid-3">
      <div class="card card-pad" v-for="q in queue" :key="q.token">
        <div class="flex items-center justify-between" style="margin-bottom:0.75rem">
          <span class="token">{{ q.token }}</span>
          <span class="badge" :class="q.status==='In Consultation'?'badge-info':q.status==='Waiting'?'badge-warning':'badge-success'">{{ q.status }}</span>
        </div>
        <div class="strong">{{ q.patient }}</div>
        <div class="muted" style="font-size:0.8rem">{{ q.dept }} · Dr. {{ q.doctor }}</div>
        <div class="muted mt-3" style="font-size:0.75rem"><i class="bi bi-clock"></i> {{ q.time }}</div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const queue = ref([
  { token:'A-042', patient:'Sarah Johnson', dept:'Cardiology', doctor:'John Doe', time:'09:32', status:'In Consultation' },
  { token:'A-043', patient:'Michael Chen', dept:'Neurology', doctor:'Maria Garcia', time:'09:40', status:'Waiting' },
  { token:'A-044', patient:'Emily Davis', dept:'Pediatrics', doctor:'Lucy Smith', time:'09:45', status:'Waiting' },
  { token:'A-045', patient:'Robert Wilson', dept:'Orthopedics', doctor:'Ahmed Khan', time:'09:50', status:'Waiting' },
  { token:'A-046', patient:'Amanda Lee', dept:'Pediatrics', doctor:'Lucy Smith', time:'09:55', status:'Served' },
  { token:'A-047', patient:'David Brown', dept:'Oncology', doctor:'Nina Patel', time:'10:00', status:'Waiting' },
])
</script>
<style scoped>
.token { font-size:1.4rem; font-weight:800; color:var(--primary); letter-spacing:1px; }
</style>

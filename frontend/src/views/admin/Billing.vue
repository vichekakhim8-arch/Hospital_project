<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading"><h1 class="page-title">Billing</h1><p class="page-subtitle">Invoices, payments and outstanding balances.</p></div>
      <div class="page-actions"><button class="btn btn-primary"><i class="bi bi-receipt"></i> New Invoice</button></div>
    </div>
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-cash-stack"></i></div><div class="stat-body"><span class="stat-value">$24,850</span><span class="stat-label">Revenue (Today)</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-circle"></i></div><div class="stat-body"><span class="stat-value">$18,200</span><span class="stat-label">Collected</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-exclamation-circle"></i></div><div class="stat-body"><span class="stat-value">$6,650</span><span class="stat-label">Outstanding</span></div></div>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Invoice</th><th>Patient</th><th>Date</th><th>Amount</th><th>Method</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
          <tbody>
            <tr v-for="b in bills" :key="b.id">
              <td data-label="Invoice"><span class="muted">#INV-{{ b.id }}</span></td>
              <td data-label="Patient"><div class="cell-user"><div class="avatar sm">{{ ini(b.patient) }}</div><div class="name">{{ b.patient }}</div></div></td>
              <td data-label="Date"><span class="muted">{{ b.date }}</span></td>
              <td data-label="Amount"><span class="strong">${{ b.amount }}</span></td>
              <td data-label="Method">{{ b.method }}</td>
              <td data-label="Status"><span class="badge" :class="b.status==='Paid'?'badge-success':b.status==='Pending'?'badge-warning':'badge-danger'">{{ b.status }}</span></td>
              <td data-label="Actions"><div class="row-actions" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm"><i class="bi bi-eye"></i></button><button class="btn btn-ghost btn-sm"><i class="bi bi-printer"></i></button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref } from 'vue'
const bills = ref([
  { id:1042, patient:'Sarah Johnson', date:'Aug 18', amount:320, method:'Card', status:'Paid' },
  { id:1043, patient:'Michael Chen', date:'Aug 18', amount:1500, method:'Insurance', status:'Pending' },
  { id:1044, patient:'Emily Davis', date:'Aug 17', amount:85, method:'Cash', status:'Paid' },
  { id:1045, patient:'Robert Wilson', date:'Aug 17', amount:640, method:'Card', status:'Overdue' },
  { id:1046, patient:'David Brown', date:'Aug 16', amount:2200, method:'Insurance', status:'Pending' },
])
const ini = (n) => n.split(' ').map(w=>w[0]).slice(0,2).join('').toUpperCase()
</script>

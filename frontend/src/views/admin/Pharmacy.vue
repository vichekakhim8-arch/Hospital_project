<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading"><h1 class="page-title">Pharmacy</h1><p class="page-subtitle">Inventory, dispensing and point of sale.</p></div>
      <div class="page-actions">
        <button class="btn btn-outline"><i class="bi bi-plus-circle"></i> Add Stock</button>
        <button class="btn btn-primary"><i class="bi bi-cart-check"></i> New Sale</button>
      </div>
    </div>
    <div class="stat-grid">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-capsule"></i></div><div class="stat-body"><span class="stat-value">842</span><span class="stat-label">Medicines</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-circle"></i></div><div class="stat-body"><span class="stat-value">610</span><span class="stat-label">In Stock</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--danger)"><i class="bi bi-exclamation-triangle"></i></div><div class="stat-body"><span class="stat-value">28</span><span class="stat-label">Low Stock</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-cash-coin"></i></div><div class="stat-body"><span class="stat-value">$8,240</span><span class="stat-label">Today Sales</span></div></div>
    </div>
    <div class="toolbar">
      <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" type="search" placeholder="Search medicines..." v-model="search" /></div>
      <select class="form-select" v-model="filter"><option value="">All</option><option value="low">Low Stock</option><option value="ok">In Stock</option></select>
    </div>
    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Medicine</th><th>Category</th><th>Stock</th><th>Price</th><th>Status</th><th class="text-right">Action</th></tr></thead>
          <tbody>
            <tr v-for="m in filtered" :key="m.id">
              <td data-label="Medicine"><div class="cell-user"><div class="avatar sm" style="background:var(--success)"><i class="bi bi-capsule"></i></div><div class="name">{{ m.name }}</div></div></td>
              <td data-label="Category"><span class="muted">{{ m.cat }}</span></td>
              <td data-label="Stock">{{ m.stock }} {{ m.unit }}</td>
              <td data-label="Price"><span class="strong">${{ m.price }}</span></td>
              <td data-label="Status"><span class="badge" :class="m.stock < 30 ? 'badge-danger' : 'badge-success'">{{ m.stock < 30 ? 'Low' : 'In Stock' }}</span></td>
              <td data-label="Action"><div class="row-actions" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm"><i class="bi bi-cart-plus"></i></button></div></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue'
const search = ref(''); const filter = ref('')
const meds = ref([
  { id:1, name:'Amoxicillin 500mg', cat:'Antibiotic', stock:120, unit:'box', price:12.5 },
  { id:2, name:'Paracetamol 1g', cat:'Analgesic', stock:18, unit:'box', price:6.0 },
  { id:3, name:'Ibuprofen 400mg', cat:'Anti-inflammatory', stock:75, unit:'box', price:8.2 },
  { id:4, name:'Metformin 850mg', cat:'Antidiabetic', stock:22, unit:'box', price:9.9 },
  { id:5, name:'Salbutamol Inhaler', cat:'Respiratory', stock:140, unit:'unit', price:14.0 },
])
const filtered = computed(() => meds.value.filter(m => (!search.value || m.name.toLowerCase().includes(search.value.toLowerCase())) && (!filter.value || (filter.value==='low' ? m.stock<30 : m.stock>=30))))
</script>

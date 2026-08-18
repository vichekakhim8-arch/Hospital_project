<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Medicines</h1>
        <p class="page-subtitle">Manage your medicine catalog and stock levels.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openForm()"><i class="bi bi-plus-circle"></i> Add Medicine</button>
      </div>
    </div>

    <div class="stat-grid stat-compact">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-capsule"></i></div><div class="stat-body"><span class="stat-value">{{ pharmacy.medicines.length }}</span><span class="stat-label">Total</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-check2-circle"></i></div><div class="stat-body"><span class="stat-value">{{ inStock }}</span><span class="stat-label">Healthy</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--danger)"><i class="bi bi-exclamation-triangle"></i></div><div class="stat-body"><span class="stat-value">{{ low }}</span><span class="stat-label">Low stock</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-cash-stack"></i></div><div class="stat-body"><span class="stat-value">{{ currency(totalValue()) }}</span><span class="stat-label">Stock value</span></div></div>
    </div>

    <div class="toolbar">
      <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" v-model="search" placeholder="Search medicines..." /></div>
      <select class="form-select" v-model="catFilter"><option value="">All categories</option><option v-for="c in pharmacy.categories" :key="c.id" :value="c.id">{{ c.name }}</option></select>
      <select class="form-select" v-model="statusFilter"><option value="">Any status</option><option value="low">Low stock</option><option value="ok">In stock</option></select>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Medicine</th><th>Category</th><th class="text-right">Stock</th><th class="text-right">Price</th><th>Expiry</th><th>Status</th><th class="text-right">Action</th></tr></thead>
          <tbody>
            <tr v-for="m in filtered" :key="m.id">
              <td data-label="Medicine"><div class="cell-user"><div class="avatar sm" :style="{background:catMeta(m.categoryId).color}"><i class="bi" :class="catMeta(m.categoryId).icon"></i></div><div class="name">{{ m.name }}</div></div></td>
              <td data-label="Category"><span class="muted">{{ catName(m.categoryId) }}</span></td>
              <td data-label="Stock" class="text-right">{{ m.stock }} {{ m.unit }}</td>
              <td data-label="Price" class="text-right strong">{{ currency(m.price) }}</td>
              <td data-label="Expiry"><span class="muted">{{ m.expiry }}</span></td>
              <td data-label="Status"><span class="badge" :class="m.stock <= m.min ? 'badge-danger' : 'badge-success'">{{ m.stock <= m.min ? 'Low' : 'In Stock' }}</span></td>
              <td data-label="Action" class="text-right"><div class="row-actions" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" @click="openForm(m)"><i class="bi bi-pencil"></i></button><button class="btn btn-ghost btn-sm" @click="remove(m)"><i class="bi bi-trash"></i></button></div></td>
            </tr>
            <tr v-if="!filtered.length"><td colspan="7"><div class="empty-state"><i class="bi bi-capsule"></i><p>No medicines match your filters</p></div></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit medicine' : 'Add medicine'">
      <form class="pharm-form" @submit.prevent="save">
        <div class="form-group"><label class="form-label">Name</label><input class="form-control" v-model="form.name" required placeholder="e.g. Amoxicillin 500mg" /></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Category</label><select class="form-control form-select" v-model="form.categoryId" required><option v-for="c in pharmacy.categories" :key="c.id" :value="c.id">{{ c.name }}</option></select></div>
          <div class="form-group"><label class="form-label">Supplier</label><select class="form-control form-select" v-model="form.supplierId"><option v-for="s in pharmacy.suppliers" :key="s.id" :value="s.id">{{ s.name }}</option></select></div>
        </div>
        <div class="grid grid-3">
          <div class="form-group"><label class="form-label">Stock</label><input class="form-control" type="number" min="0" v-model.number="form.stock" /></div>
          <div class="form-group"><label class="form-label">Min level</label><input class="form-control" type="number" min="0" v-model.number="form.min" /></div>
          <div class="form-group"><label class="form-label">Unit</label><input class="form-control" v-model="form.unit" /></div>
        </div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Price</label><input class="form-control" type="number" min="0" step="0.01" v-model.number="form.price" /></div>
          <div class="form-group"><label class="form-label">Cost</label><input class="form-control" type="number" min="0" step="0.01" v-model.number="form.cost" /></div>
        </div>
        <div class="form-group"><label class="form-label">Expiry date</label><input class="form-control" type="date" v-model="form.expiry" /></div>
      </form>
      <div class="modal-foot">
        <button class="btn btn-outline" @click="showForm=false">Cancel</button>
        <button class="btn btn-primary" @click="save"><i class="bi bi-check2"></i> Save</button>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppModal from '../../components/common/AppModal.vue'
import { pharmacy, currency, catName, catMeta, lowStockCount, totalValue } from './data.js'

const search = ref('')
const catFilter = ref('')
const statusFilter = ref('')
const showForm = ref(false)
const editing = ref(null)
const form = ref(blankForm())

const inStock = computed(() => pharmacy.medicines.filter((m) => m.stock > m.min).length)
const low = lowStockCount()
const filtered = computed(() =>
  pharmacy.medicines.filter(
    (m) =>
      (!search.value || m.name.toLowerCase().includes(search.value.toLowerCase())) &&
      (!catFilter.value || m.categoryId === Number(catFilter.value)) &&
      (!statusFilter.value || (statusFilter.value === 'low' ? m.stock <= m.min : m.stock > m.min))
  )
)

function blankForm() {
  return { name: '', categoryId: pharmacy.categories[0]?.id || 1, supplierId: pharmacy.suppliers[0]?.id || 1, stock: 0, min: 20, unit: 'box', price: 0, cost: 0, expiry: '' }
}
function openForm(m) {
  editing.value = m ? m.id : null
  form.value = m ? { ...m } : blankForm()
  showForm.value = true
}
function save() {
  if (editing.value) {
    const i = pharmacy.medicines.findIndex((x) => x.id === editing.value)
    if (i > -1) pharmacy.medicines[i] = { ...pharmacy.medicines[i], ...form.value }
  } else {
    const id = Math.max(0, ...pharmacy.medicines.map((x) => x.id)) + 1
    pharmacy.medicines.push({ id, ...form.value })
  }
  showForm.value = false
}
function remove(m) {
  if (confirm(`Remove ${m.name}?`)) {
    pharmacy.medicines = pharmacy.medicines.filter((x) => x.id !== m.id)
  }
}
</script>

<style scoped>
.stat-compact .stat-card { padding: 1rem 1.25rem; }
.pharm-form .form-group { margin-bottom: 0.9rem; }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

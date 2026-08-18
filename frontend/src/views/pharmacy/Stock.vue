<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Stock Movement</h1>
        <p class="page-subtitle">Purchases, sales and manual adjustments in real time.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline" @click="openAdjust()"><i class="bi bi-sliders"></i> Manual adjust</button>
        <button class="btn btn-primary" @click="openPurchase()"><i class="bi bi-box-arrow-in-down"></i> Record purchase</button>
      </div>
    </div>

    <div class="stat-grid stat-compact">
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-arrow-down-left"></i></div><div class="stat-body"><span class="stat-value">{{ purchases }}</span><span class="stat-label">Purchases</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-arrow-up-right"></i></div><div class="stat-body"><span class="stat-value">{{ salesCount }}</span><span class="stat-label">Sales out</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--warning)"><i class="bi bi-sliders"></i></div><div class="stat-body"><span class="stat-value">{{ adjusts }}</span><span class="stat-label">Adjustments</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-box-seam"></i></div><div class="stat-body"><span class="stat-value">{{ pharmacy.stock.length }}</span><span class="stat-label">Entries</span></div></div>
    </div>

    <div class="toolbar">
      <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" v-model="search" placeholder="Search medicine or reference..." /></div>
      <select class="form-select" v-model="typeFilter"><option value="">All types</option><option value="purchase">Purchase</option><option value="sale">Sale</option><option value="adjust">Adjustment</option></select>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Date</th><th>Medicine</th><th>Type</th><th class="text-right">Qty</th><th class="text-right">Balance</th><th>Reference</th></tr></thead>
          <tbody>
            <tr v-for="e in filtered" :key="e.id">
              <td data-label="Date"><span class="muted">{{ e.date }}</span></td>
              <td data-label="Medicine"><span class="strong">{{ e.medicine }}</span></td>
              <td data-label="Type"><span class="badge" :class="typeBadge(e.type)"><i :class="typeIcon(e.type)"></i> {{ e.type }}</span></td>
              <td data-label="Qty" class="text-right"><span :class="e.qty >= 0 ? 'pos' : 'neg'">{{ e.qty >= 0 ? '+' : '' }}{{ e.qty }}</span></td>
              <td data-label="Balance" class="text-right">{{ e.balance }}</td>
              <td data-label="Reference"><span class="muted">{{ e.ref }}</span></td>
            </tr>
            <tr v-if="!filtered.length"><td colspan="6"><div class="empty-state"><i class="bi bi-box-seam"></i><p>No stock movements yet</p></div></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-model="showForm" :title="formType === 'purchase' ? 'Record purchase' : 'Manual adjustment'">
      <form class="pharm-form" @submit.prevent="save">
        <div class="form-group"><label class="form-label">Medicine</label><select class="form-control form-select" v-model="form.medicineId" required><option v-for="m in pharmacy.medicines" :key="m.id" :value="m.id">{{ m.name }} ({{ m.stock }} {{ m.unit }})</option></select></div>
        <div class="form-group"><label class="form-label">Quantity {{ formType === 'adjust' ? '(can be negative)' : '' }}</label><input class="form-control" type="number" v-model.number="form.qty" required /></div>
        <div class="form-group"><label class="form-label">Reference</label><input class="form-control" v-model="form.ref" :placeholder="formType === 'purchase' ? 'PO-000' : 'ADJ-00'" /></div>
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
import { pharmacy, today } from './data.js'

const search = ref('')
const typeFilter = ref('')
const showForm = ref(false)
const formType = ref('purchase')
const form = ref({ medicineId: null, qty: 0, ref: '' })

const purchases = computed(() => pharmacy.stock.filter((e) => e.type === 'purchase').length)
const salesCount = computed(() => pharmacy.stock.filter((e) => e.type === 'sale').length)
const adjusts = computed(() => pharmacy.stock.filter((e) => e.type === 'adjust').length)

const filtered = computed(() =>
  pharmacy.stock
    .filter(
      (e) =>
        (!search.value || (e.medicine + e.ref).toLowerCase().includes(search.value.toLowerCase())) &&
        (!typeFilter.value || e.type === typeFilter.value)
    )
    .slice()
    .sort((a, b) => b.id - a.id)
)

const typeBadge = (t) => ({ purchase: 'badge-success', sale: 'badge-info', adjust: 'badge-warning' }[t] || 'badge-muted')
const typeIcon = (t) => ({ purchase: 'bi bi-box-arrow-in-down', sale: 'bi bi-cart-check', adjust: 'bi bi-sliders' }[t])

function openPurchase() { formType.value = 'purchase'; form.value = { medicineId: pharmacy.medicines[0]?.id, qty: 0, ref: '' }; showForm.value = true }
function openAdjust() { formType.value = 'adjust'; form.value = { medicineId: pharmacy.medicines[0]?.id, qty: 0, ref: '' }; showForm.value = true }
function save() {
  const med = pharmacy.medicines.find((m) => m.id === form.value.medicineId)
  if (!med) return
  if (formType.value === 'adjust') {
    med.stock = Math.max(0, med.stock + form.value.qty)
  } else {
    med.stock += Math.max(0, form.value.qty)
  }
  pharmacy.stock.unshift({
    id: pharmacy.stock.length + 1,
    medicine: med.name,
    type: formType.value === 'adjust' ? 'adjust' : 'purchase',
    qty: formType.value === 'adjust' ? form.value.qty : Math.abs(form.value.qty),
    balance: med.stock,
    ref: form.value.ref || (formType.value === 'adjust' ? 'ADJ' : 'PO'),
    date: today(),
  })
  showForm.value = false
}
</script>

<style scoped>
.stat-compact .stat-card { padding: 1rem 1.25rem; }
.pos { color: var(--success); font-weight: 700; }
.neg { color: var(--danger); font-weight: 700; }
.pharm-form .form-group { margin-bottom: 0.9rem; }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

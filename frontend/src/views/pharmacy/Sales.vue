<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Sales</h1>
        <p class="page-subtitle">Track every transaction processed at the pharmacy.</p>
      </div>
      <div class="page-actions">
        <router-link to="/pharmacy/pos" class="btn btn-primary"><i class="bi bi-plus-circle"></i> New Sale</router-link>
      </div>
    </div>

    <div class="stat-grid stat-compact">
      <div class="stat-card"><div class="stat-icon" style="background:var(--primary)"><i class="bi bi-receipt"></i></div><div class="stat-body"><span class="stat-value">{{ pharmacy.sales.length }}</span><span class="stat-label">Transactions</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--success)"><i class="bi bi-cash-coin"></i></div><div class="stat-body"><span class="stat-value">{{ currency(totalRevenue) }}</span><span class="stat-label">Revenue</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--info)"><i class="bi bi-credit-card-2-front"></i></div><div class="stat-body"><span class="stat-value">{{ currency(cardRevenue) }}</span><span class="stat-label">Card</span></div></div>
      <div class="stat-card"><div class="stat-icon" style="background:var(--purple)"><i class="bi bi-people"></i></div><div class="stat-body"><span class="stat-value">{{ avgTicket }}</span><span class="stat-label">Avg ticket</span></div></div>
    </div>

    <div class="toolbar">
      <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" v-model="search" placeholder="Search invoice or customer..." /></div>
      <select class="form-select" v-model="methodFilter"><option value="">All methods</option><option>Card</option><option>Cash</option><option>Mobile</option></select>
    </div>

    <div class="card">
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead><tr><th>Invoice</th><th>Customer</th><th class="text-right">Items</th><th>Method</th><th class="text-right">Total</th><th>Date</th><th class="text-right">Action</th></tr></thead>
          <tbody>
            <tr v-for="s in filtered" :key="s.id">
              <td data-label="Invoice"><span class="strong">{{ s.invoice }}</span></td>
              <td data-label="Customer">{{ s.customer }}</td>
              <td data-label="Items" class="text-right">{{ s.items }}</td>
              <td data-label="Method"><span class="badge" :class="methodBadge(s.method)">{{ s.method }}</span></td>
              <td data-label="Total" class="text-right strong">{{ currency(s.total) }}</td>
              <td data-label="Date"><span class="muted">{{ s.date }}</span></td>
              <td data-label="Action" class="text-right"><div class="row-actions" style="justify-content:flex-end"><button class="btn btn-ghost btn-sm" @click="view(s)"><i class="bi bi-eye"></i></button><button class="btn btn-ghost btn-sm" @click="refund(s)"><i class="bi bi-arrow-counterclockwise"></i></button></div></td>
            </tr>
            <tr v-if="!filtered.length"><td colspan="7"><div class="empty-state"><i class="bi bi-receipt"></i><p>No sales match your filters</p></div></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-model="showView" :title="active?.invoice || 'Sale'">
      <div v-if="active" class="rx-detail">
        <div class="rx-row"><span>Invoice</span><strong>{{ active.invoice }}</strong></div>
        <div class="rx-row"><span>Customer</span><strong>{{ active.customer }}</strong></div>
        <div class="rx-row"><span>Method</span><strong>{{ active.method }}</strong></div>
        <div class="rx-row"><span>Cashier</span><strong>{{ active.cashier }}</strong></div>
        <div class="rx-row"><span>Date</span><strong>{{ active.date }}</strong></div>
        <div class="rx-row"><span>Items</span><strong>{{ active.items }}</strong></div>
        <div class="rx-row"><span>Total</span><strong>{{ currency(active.total) }}</strong></div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-outline" @click="showView=false">Close</button>
        <button class="btn btn-primary" @click="printView"><i class="bi bi-printer"></i> Print</button>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppModal from '../../components/common/AppModal.vue'
import { pharmacy, currency } from './data.js'

const search = ref('')
const methodFilter = ref('')
const showView = ref(false)
const active = ref(null)

const totalRevenue = computed(() => pharmacy.sales.reduce((s, x) => s + x.total, 0))
const cardRevenue = computed(() => pharmacy.sales.filter((x) => x.method === 'Card').reduce((s, x) => s + x.total, 0))
const avgTicket = computed(() => (pharmacy.sales.length ? currency(totalRevenue.value / pharmacy.sales.length) : currency(0)))

const filtered = computed(() =>
  pharmacy.sales.filter(
    (s) =>
      (!search.value || (s.invoice + s.customer).toLowerCase().includes(search.value.toLowerCase())) &&
      (!methodFilter.value || s.method === methodFilter.value)
  )
)

const methodBadge = (m) => ({ Cash: 'badge-success', Card: 'badge-info', Mobile: 'badge-purple' }[m] || 'badge-muted')
function view(s) { active.value = s; showView.value = true }
function printView() { window.print() }
function refund(s) { if (confirm(`Refund ${s.invoice}?`)) pharmacy.sales = pharmacy.sales.filter((x) => x.id !== s.id) }
</script>

<style scoped>
.stat-compact .stat-card { padding: 1rem 1.25rem; }
.rx-row { display: flex; justify-content: space-between; padding: 0.6rem 0; border-bottom: 1px solid var(--border); font-size: 0.88rem; }
.rx-row:last-child { border-bottom: none; }
.rx-row span { color: var(--text-muted); }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

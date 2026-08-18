<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Billing Dashboard</h1>
        <p class="page-subtitle">Financial overview, payment activity and outstanding balances.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-download"></i> Export
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-receipt"></i> New Invoice
        </button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card" v-for="stat in stats" :key="stat.label">
        <div class="stat-icon" :style="{ background: stat.color }">
          <i :class="stat.icon"></i>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ stat.value }}</span>
          <span class="stat-label">{{ stat.label }}</span>
        </div>
      </div>
    </div>

    <div class="content-grid two-col">
      <div class="card">
        <div class="card-header">
          <h3>Revenue Trend</h3>
          <span class="chip success">+12.4%</span>
        </div>
        <div class="mini-chart">
          <div v-for="item in revenueBars" :key="item.label" class="bar-group">
            <span class="bar" :style="{ height: item.value + '%' }"></span>
            <small>{{ item.label }}</small>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Outstanding</h3>
          <span class="chip warning">7 accounts</span>
        </div>
        <div class="stack-list">
          <div class="stack-item" v-for="item in outstanding" :key="item.name">
            <div class="stack-user">
              <div class="avatar sm">{{ initials(item.name) }}</div>
              <div>
                <strong>{{ item.name }}</strong>
                <small>{{ item.date }}</small>
              </div>
            </div>
            <div class="amount-block">
              <span>{{ item.amount }}</span>
              <small>{{ item.status }}</small>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>Recent Invoices</h3>
        <router-link class="link" to="/admin/billing/invoices">View all</router-link>
      </div>
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Patient</th>
              <th>Created</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="invoice in invoices" :key="invoice.id">
              <td data-label="Invoice"><span class="muted">#INV-{{ invoice.id }}</span></td>
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ initials(invoice.patient) }}</div>
                  <div class="name">{{ invoice.patient }}</div>
                </div>
              </td>
              <td data-label="Created"><span class="muted">{{ invoice.date }}</span></td>
              <td data-label="Amount"><span class="strong">{{ invoice.amount }}</span></td>
              <td data-label="Method">{{ invoice.method }}</td>
              <td data-label="Status"><span class="badge" :class="badgeClass(invoice.status)">{{ invoice.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const stats = ref([
  { label: 'Total Revenue', value: '$48,260', color: 'var(--primary)', icon: 'bi bi-currency-dollar' },
  { label: 'Collected', value: '$35,990', color: 'var(--success)', icon: 'bi bi-check2-circle' },
  { label: 'Pending', value: '$9,740', color: 'var(--warning)', icon: 'bi bi-hourglass-split' },
  { label: 'Refunds', value: '$1,530', color: 'var(--danger)', icon: 'bi bi-arrow-counterclockwise' },
])

const revenueBars = ref([
  { label: 'Jan', value: 42 },
  { label: 'Feb', value: 58 },
  { label: 'Mar', value: 49 },
  { label: 'Apr', value: 72 },
  { label: 'May', value: 66 },
  { label: 'Jun', value: 82 },
  { label: 'Jul', value: 91 },
])

const outstanding = ref([
  { name: 'Sarah Johnson', date: 'Due today', amount: '$780', status: 'Pending' },
  { name: 'Michael Chen', date: 'Due in 2 days', amount: '$1,260', status: 'Follow up' },
  { name: 'Emily Davis', date: 'Due in 4 days', amount: '$460', status: 'Review' },
])

const invoices = ref([
  { id: 1045, patient: 'Sarah Johnson', date: 'Aug 18, 2026', amount: '$780', method: 'Card', status: 'Paid' },
  { id: 1046, patient: 'Michael Chen', date: 'Aug 18, 2026', amount: '$1,260', method: 'Insurance', status: 'Pending' },
  { id: 1047, patient: 'Emily Davis', date: 'Aug 17, 2026', amount: '$460', method: 'Cash', status: 'Paid' },
  { id: 1048, patient: 'Robert Wilson', date: 'Aug 16, 2026', amount: '$2,150', method: 'Bank Transfer', status: 'Overdue' },
])

const initials = (name) => name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()

const badgeClass = (status) => {
  if (status === 'Paid') return 'badge-success'
  if (status === 'Pending') return 'badge-warning'
  return 'badge-danger'
}
</script>

<style scoped>
.page {
  padding-bottom: 1.5rem;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.page-heading {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.page-title {
  margin: 0;
  font-size: clamp(1.6rem, 2vw, 2.2rem);
  font-weight: 800;
  color: var(--gray-900);
}

.page-subtitle {
  margin: 0;
  color: var(--gray-500);
  font-size: 0.96rem;
}

.page-actions {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.content-grid {
  display: grid;
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.two-col {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}

.card {
  background: var(--surface);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  padding: 1.25rem;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.card-header h3 {
  margin: 0;
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--gray-900);
}

.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.35rem;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  font-size: 0.72rem;
  font-weight: 700;
}

.chip.success {
  background: rgba(16, 185, 129, 0.1);
  color: var(--success);
}

.chip.warning {
  background: rgba(245, 158, 11, 0.12);
  color: var(--warning);
}

.mini-chart {
  height: 220px;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  align-items: end;
  gap: 0.8rem;
  padding: 1rem 0.25rem 0.35rem;
}

.bar-group {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: end;
  gap: 0.5rem;
}

.bar {
  width: 100%;
  max-width: 32px;
  border-radius: 10px 10px 0 0;
  background: linear-gradient(180deg, rgba(42, 125, 225, 0.9), rgba(42, 125, 225, 0.45));
  min-height: 18px;
}

.bar-group small {
  font-size: 0.7rem;
  color: var(--gray-500);
}

.stack-list {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.stack-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.9rem 0.75rem;
  border: 1px solid var(--gray-200);
  border-radius: 14px;
  background: var(--gray-50);
}

.stack-user {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.stack-user strong {
  display: block;
  font-size: 0.92rem;
  color: var(--gray-900);
}

.stack-user small,
.amount-block small {
  color: var(--gray-500);
}

.amount-block {
  text-align: right;
}

.amount-block span {
  display: block;
  font-weight: 700;
  color: var(--gray-900);
}

.link {
  color: var(--primary);
  text-decoration: none;
  font-weight: 600;
}

.table-wrap {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 720px;
}

.data-table th,
.data-table td {
  padding: 0.9rem 0.8rem;
  border-bottom: 1px solid var(--gray-200);
  text-align: left;
}

.data-table th {
  font-size: 0.73rem;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--gray-500);
  background: rgba(15, 23, 42, 0.02);
}

.cell-user {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.avatar {
  width: 2.1rem;
  height: 2.1rem;
  border-radius: 50%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  font-weight: 700;
  background: linear-gradient(135deg, var(--primary), #7dd3fc);
  color: white;
}

.avatar.sm {
  width: 1.8rem;
  height: 1.8rem;
  font-size: 0.62rem;
}

.name,
.muted,
.strong {
  font-weight: 600;
}

.muted {
  color: var(--gray-500);
}

.strong {
  color: var(--gray-900);
}

.badge {
  display: inline-flex;
  align-items: center;
  padding: 0.35rem 0.65rem;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 700;
}

.badge-success {
  background: rgba(16, 185, 129, 0.12);
  color: var(--success);
}

.badge-warning {
  background: rgba(245, 158, 11, 0.12);
  color: var(--warning);
}

.badge-danger {
  background: rgba(239, 68, 68, 0.12);
  color: var(--danger);
}

@media (max-width: 820px) {
  .page-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }

  .two-col {
    grid-template-columns: 1fr;
  }
}
</style>

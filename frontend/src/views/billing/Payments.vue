<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Payments</h1>
        <p class="page-subtitle">Recent payment activity and collection status by method.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-arrow-repeat"></i> Sync
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-wallet2"></i> Record Payment
        </button>
      </div>
    </div>

    <div class="stat-grid">
      <div class="stat-card" v-for="item in summary" :key="item.label">
        <div class="stat-icon" :style="{ background: item.color }">
          <i :class="item.icon"></i>
        </div>
        <div class="stat-body">
          <span class="stat-value">{{ item.value }}</span>
          <span class="stat-label">{{ item.label }}</span>
        </div>
      </div>
    </div>

    <div class="content-grid two-col">
      <div class="card">
        <div class="card-header">
          <h3>Payment Methods</h3>
          <span class="chip success">Updated today</span>
        </div>
        <div class="method-list">
          <div class="method-item" v-for="method in methods" :key="method.name">
            <div class="method-label">
              <i :class="method.icon"></i>
              <span>{{ method.name }}</span>
            </div>
            <div class="method-progress">
              <span :style="{ width: method.percent + '%', background: method.color }"></span>
            </div>
            <strong>{{ method.value }}</strong>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">
          <h3>Payment Timeline</h3>
          <span class="chip warning">This week</span>
        </div>
        <div class="timeline">
          <div class="timeline-item" v-for="payment in timeline" :key="payment.id">
            <div class="timeline-dot"></div>
            <div class="timeline-body">
              <strong>{{ payment.patient }}</strong>
              <small>{{ payment.note }}</small>
            </div>
            <div class="timeline-amount">{{ payment.amount }}</div>
          </div>
        </div>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <h3>Recent Transactions</h3>
        <a href="#" class="link">Export</a>
      </div>
      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Invoice</th>
              <th>Method</th>
              <th>Time</th>
              <th>Amount</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="transaction in transactions" :key="transaction.id">
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ initials(transaction.patient) }}</div>
                  <div class="name">{{ transaction.patient }}</div>
                </div>
              </td>
              <td data-label="Invoice"><span class="muted">#INV-{{ transaction.id }}</span></td>
              <td data-label="Method">{{ transaction.method }}</td>
              <td data-label="Time"><span class="muted">{{ transaction.time }}</span></td>
              <td data-label="Amount"><span class="strong">{{ transaction.amount }}</span></td>
              <td data-label="Status"><span class="badge" :class="badgeClass(transaction.status)">{{ transaction.status }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const summary = ref([
  { label: 'Cash Collected', value: '$12,480', color: 'var(--success)', icon: 'bi bi-cash-stack' },
  { label: 'Card Payments', value: '$18,320', color: 'var(--primary)', icon: 'bi bi-credit-card-2-front' },
  { label: 'Insurance', value: '$9,610', color: 'var(--warning)', icon: 'bi bi-shield-check' },
  { label: 'Refunds', value: '$1,260', color: 'var(--danger)', icon: 'bi bi-arrow-counterclockwise' },
])

const methods = ref([
  { name: 'Card', value: '$18,320', percent: 72, color: 'var(--primary)', icon: 'bi bi-credit-card-2-front' },
  { name: 'Cash', value: '$12,480', percent: 54, color: 'var(--success)', icon: 'bi bi-cash-stack' },
  { name: 'Insurance', value: '$9,610', percent: 38, color: 'var(--warning)', icon: 'bi bi-shield-check' },
])

const timeline = ref([
  { id: 1, patient: 'Sarah Johnson', note: 'Card payment processed', amount: '+$780' },
  { id: 2, patient: 'Michael Chen', note: 'Insurance claim approved', amount: '+$1,260' },
  { id: 3, patient: 'Emily Davis', note: 'Cash payment received', amount: '+$460' },
  { id: 4, patient: 'Robert Wilson', note: 'Payment reminder sent', amount: '-$2,150' },
])

const transactions = ref([
  { id: 1042, patient: 'Sarah Johnson', method: 'Card', time: '09:42 AM', amount: '$780', status: 'Approved' },
  { id: 1043, patient: 'Michael Chen', method: 'Insurance', time: '10:10 AM', amount: '$1,260', status: 'Pending' },
  { id: 1044, patient: 'Emily Davis', method: 'Cash', time: '11:08 AM', amount: '$460', status: 'Approved' },
  { id: 1045, patient: 'Robert Wilson', method: 'Bank Transfer', time: '12:25 PM', amount: '$2,150', status: 'Failed' },
])

const initials = (name) => name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()

const badgeClass = (status) => {
  if (status === 'Approved') return 'badge-success'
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

.stat-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  margin-bottom: 1.5rem;
}

.stat-card {
  background: var(--surface);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-xl);
  padding: 1rem 1.1rem;
  display: flex;
  align-items: center;
  gap: 0.85rem;
  box-shadow: var(--shadow-sm);
}

.stat-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  font-size: 1.15rem;
}

.stat-body {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.stat-value {
  font-size: 1.3rem;
  font-weight: 800;
  color: var(--gray-900);
}

.stat-label {
  font-size: 0.78rem;
  color: var(--gray-500);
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

.method-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.method-item {
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  align-items: center;
  gap: 0.7rem;
}

.method-label {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--gray-700);
  font-weight: 600;
}

.method-progress {
  height: 10px;
  background: var(--gray-200);
  border-radius: 999px;
  overflow: hidden;
}

.method-progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
}

.timeline {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
}

.timeline-item {
  display: grid;
  grid-template-columns: 12px 1fr auto;
  gap: 0.8rem;
  align-items: center;
  padding: 0.6rem 0;
  border-bottom: 1px solid var(--gray-200);
}

.timeline-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 0 4px rgba(42, 125, 225, 0.12);
}

.timeline-body {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
}

.timeline-body strong {
  color: var(--gray-900);
}

.timeline-body small {
  color: var(--gray-500);
}

.timeline-amount {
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
  min-width: 760px;
}

.data-table th,
.data-table td {
  padding: 0.9rem 0.75rem;
  border-bottom: 1px solid var(--gray-200);
  text-align: left;
}

.data-table th {
  font-size: 0.72rem;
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
    flex-wrap: wrap;
  }

  .two-col,
  .method-item {
    grid-template-columns: 1fr;
  }
}
</style>

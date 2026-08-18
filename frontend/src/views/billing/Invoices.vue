<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Invoices</h1>
        <p class="page-subtitle">Review invoices, payment statuses and pending collections.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-funnel"></i> Filter
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-plus-lg"></i> Create Invoice
        </button>
      </div>
    </div>

    <div class="card">
      <div class="toolbar">
        <div class="search-box">
          <i class="bi bi-search"></i>
          <input type="text" placeholder="Search patient or invoice" v-model="search" />
        </div>
        <div class="segmented">
          <button class="segment active">All</button>
          <button class="segment">Paid</button>
          <button class="segment">Pending</button>
          <button class="segment">Overdue</button>
        </div>
      </div>

      <div class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Patient</th>
              <th>Department</th>
              <th>Date</th>
              <th>Due</th>
              <th>Amount</th>
              <th>Status</th>
              <th class="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="item in filteredInvoices" :key="item.id">
              <td data-label="Invoice"><span class="muted">#INV-{{ item.id }}</span></td>
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ initials(item.patient) }}</div>
                  <div class="name">{{ item.patient }}</div>
                </div>
              </td>
              <td data-label="Department">{{ item.department }}</td>
              <td data-label="Date"><span class="muted">{{ item.date }}</span></td>
              <td data-label="Due"><span class="muted">{{ item.due }}</span></td>
              <td data-label="Amount"><span class="strong">{{ item.amount }}</span></td>
              <td data-label="Status"><span class="badge" :class="badgeClass(item.status)">{{ item.status }}</span></td>
              <td data-label="Action">
                <div class="row-actions">
                  <button class="btn btn-ghost btn-sm"><i class="bi bi-eye"></i></button>
                  <button class="btn btn-ghost btn-sm"><i class="bi bi-printer"></i></button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'

const search = ref('')
const invoices = ref([
  { id: 1042, patient: 'Sarah Johnson', department: 'Cardiology', date: 'Aug 18', due: 'Aug 25', amount: '$780', status: 'Paid' },
  { id: 1043, patient: 'Michael Chen', department: 'Neurology', date: 'Aug 19', due: 'Aug 27', amount: '$1,260', status: 'Pending' },
  { id: 1044, patient: 'Emily Davis', department: 'General', date: 'Aug 17', due: 'Aug 24', amount: '$460', status: 'Paid' },
  { id: 1045, patient: 'Robert Wilson', department: 'Orthopedics', date: 'Aug 14', due: 'Aug 20', amount: '$2,150', status: 'Overdue' },
  { id: 1046, patient: 'David Brown', department: 'Pediatrics', date: 'Aug 12', due: 'Aug 18', amount: '$960', status: 'Pending' },
  { id: 1047, patient: 'Anita Patel', department: 'Laboratory', date: 'Aug 11', due: 'Aug 17', amount: '$350', status: 'Paid' },
])

const filteredInvoices = computed(() => {
  return invoices.value.filter((invoice) => {
    const q = search.value.trim().toLowerCase()
    if (!q) return true
    return (
      invoice.patient.toLowerCase().includes(q) ||
      invoice.department.toLowerCase().includes(q) ||
      invoice.id.toString().includes(q)
    )
  })
})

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
  margin-bottom: 1.25rem;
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

.card {
  background: var(--surface);
  border: 1px solid var(--gray-200);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
  padding: 1.25rem;
}

.toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 260px;
  padding: 0.7rem 0.85rem;
  border: 1px solid var(--gray-200);
  border-radius: 12px;
  background: var(--gray-50);
}

.search-box i {
  color: var(--gray-500);
}

.search-box input {
  border: none;
  outline: none;
  width: 100%;
  background: transparent;
  color: var(--gray-900);
}

.segmented {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.2rem;
  border-radius: 12px;
  background: var(--gray-100);
}

.segment {
  border: none;
  background: transparent;
  color: var(--gray-600);
  padding: 0.55rem 0.85rem;
  border-radius: 10px;
  font-weight: 600;
}

.segment.active {
  background: var(--surface);
  color: var(--primary);
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.table-wrap {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 860px;
}

.data-table th,
.data-table td {
  padding: 0.9rem 0.7rem;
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

.row-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.4rem;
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
  .page-header,
  .toolbar {
    flex-direction: column;
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
    flex-wrap: wrap;
  }

  .search-box {
    width: 100%;
    min-width: 0;
  }
}
</style>

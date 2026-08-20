<template>
  <div class="page">
    <PageHeader title="Bills" subtitle="View and track your hospital bills and payments." />

    <div class="stat-grid">
      <StatCard label="Total Billed" :value="formatCurrency(billing.total_billed)" icon="bi bi-receipt" color="var(--primary)" />
      <StatCard label="Total Paid" :value="formatCurrency(billing.total_paid)" icon="bi bi-check2-circle" color="var(--success)" />
      <StatCard label="Outstanding" :value="formatCurrency(billing.outstanding)" icon="bi bi-hourglass-split" color="var(--warning)" />
    </div>

    <div class="card">
      <div class="card-head">
        <h3><i class="bi bi-file-earmark-text" aria-hidden="true"></i> Invoices</h3>
        <span class="sub">{{ invoices.length }} invoice{{ invoices.length === 1 ? '' : 's' }}</span>
      </div>

      <LoadingState v-if="loading" text="Loading billing history…" :rows="4" />
      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Date</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Due</th>
                <th>Status</th>
                <th class="text-right">Payments</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="inv in invoices" :key="inv.id">
                <tr class="invoice-row" :class="{ 'expanded-row': expanded === inv.id }">
                  <td data-label="Invoice"><span class="strong">#{{ inv.invoice_number || inv.id }}</span></td>
                  <td data-label="Date">{{ formatDate(inv.invoice_date) }}</td>
                  <td data-label="Total">{{ formatCurrency(inv.total) }}</td>
                  <td data-label="Paid">{{ formatCurrency(inv.amount_paid) }}</td>
                  <td data-label="Due">{{ formatDate(inv.due_date) }}</td>
                  <td data-label="Status">
                    <span class="badge" :class="invoiceBadge(inv.status)">{{ inv.status || '—' }}</span>
                  </td>
                  <td data-label="Payments">
                    <div class="row-actions justify-end">
                      <button
                        v-if="inv.payments?.length"
                        type="button"
                        class="btn btn-outline btn-sm"
                        @click="togglePayments(inv.id)"
                      >
                        <i :class="expanded === inv.id ? 'bi bi-chevron-up' : 'bi bi-chevron-down'" aria-hidden="true"></i>
                        {{ inv.payments.length }} payment{{ inv.payments.length === 1 ? '' : 's' }}
                      </button>
                      <span v-else class="muted">None</span>
                    </div>
                  </td>
                </tr>
                <tr v-if="expanded === inv.id" class="payments-row">
                  <td colspan="7">
                    <div class="payments-panel">
                      <div class="payments-title"><i class="bi bi-cash-stack" aria-hidden="true"></i> Payment History</div>
                      <div class="payments-list">
                        <div v-for="(payment, index) in inv.payments" :key="index" class="payment-item">
                          <div class="payment-amount">{{ formatCurrency(payment.amount) }}</div>
                          <div class="payment-method"><i class="bi bi-credit-card" aria-hidden="true"></i> {{ payment.payment_method || '—' }}</div>
                          <div class="payment-date muted"><i class="bi bi-calendar3" aria-hidden="true"></i> {{ formatDate(payment.payment_date) }}</div>
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              </template>
              <tr v-if="invoices.length === 0">
                <td colspan="7">
                  <EmptyState icon="bi bi-receipt" title="No invoices found" message="Your billing history will appear here once you have invoices." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { getMyBilling } from '../../services/patientService'
import { formatCurrency, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import StatCard from '../../components/common/StatCard.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()

const loading = ref(false)
const billing = ref({})
const expanded = ref(null)

const invoices = computed(() => billing.value.invoices || [])

const invoiceBadge = (s) => {
  const status = String(s || '').toLowerCase()
  if (status === 'paid') return 'badge-success'
  if (status === 'partial' || status === 'pending' || status === 'unpaid') return 'badge-warning'
  if (status === 'overdue') return 'badge-danger'
  return 'badge-muted'
}

const togglePayments = (id) => {
  expanded.value = expanded.value === id ? null : id
}

const load = async () => {
  loading.value = true
  try {
    const res = await getMyBilling()
    billing.value = res?.data ?? res ?? {}
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.invoice-row.expanded-row {
  background: var(--surface-2);
}

.payments-panel {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.9rem 1rem;
}

.payments-title {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
  margin-bottom: 0.6rem;
  display: flex;
  align-items: center;
  gap: 0.4rem;
}

.payments-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.payment-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 0.55rem 0.75rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.payment-amount {
  font-weight: 700;
  color: var(--success-dark);
  font-size: 14px;
  min-width: 100px;
}

.payment-method,
.payment-date {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  font-size: 12.5px;
}

.payment-method {
  color: var(--text-secondary);
}

.payment-date {
  margin-left: auto;
}

.payment-method i,
.payment-date i {
  color: var(--primary);
}
</style>
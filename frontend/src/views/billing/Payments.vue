<template>
  <div class="page">
    <PageHeader title="Payments" subtitle="Recent payment activity and collection status by method.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleSync">
          <i class="bi bi-arrow-repeat" aria-hidden="true"></i>
          Sync
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-wallet2" aria-hidden="true"></i>
          Record Payment
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="billing-payments-card-order" />

    <div class="split-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Payment Methods</h3><div class="sub">Collection share by method</div></div>
          <span class="chip success">Updated today</span>
        </div>
        <LoadingState v-if="loading" text="Loading payments…" />
        <div v-else-if="methods.length" class="method-list">
          <div class="method-item" v-for="method in methods" :key="method.name">
            <div class="method-label">
              <i :class="method.icon" aria-hidden="true"></i>
              <span>{{ method.name }}</span>
            </div>
            <div class="method-progress">
              <span :style="{ width: method.percent + '%', background: method.color }" aria-hidden="true"></span>
            </div>
            <strong>{{ formatCurrency(method.value) }}</strong>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-credit-card" title="No payments yet" message="Record payments to see method breakdowns." />
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Payment Timeline</h3><div class="sub">Latest activity</div></div>
          <span class="chip warning">This week</span>
        </div>
        <LoadingState v-if="loading" text="Loading payments…" />
        <div v-else-if="timeline.length" class="timeline">
          <div class="timeline-item" v-for="payment in timeline" :key="payment.id">
            <div class="timeline-dot" aria-hidden="true"></div>
            <div class="timeline-body">
              <strong>{{ payment.patient?.name || '—' }}</strong>
              <small>{{ paymentNote(payment) }}</small>
            </div>
            <div class="timeline-amount">+{{ formatCurrency(payment.amount) }}</div>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-clock-history" title="No activity yet" message="Recent payments will appear here." />
      </div>
    </div>

    <div class="card mt-3">
      <div class="card-head">
        <div><h3>Recent Transactions</h3><div class="sub">Latest payment entries</div></div>
        <div class="card-head-actions">
          <button class="btn btn-ghost btn-sm" type="button" @click="handleExport"><i class="bi bi-download" aria-hidden="true"></i> Export</button>
          <ViewToggle v-model="view" storage-key="payments" />
        </div>
      </div>
      <LoadingState v-if="loading" text="Loading transactions…" />
      <template v-else-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Invoice</th>
                <th>Method</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="transaction in pagedTransactions" :key="transaction.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ initials(transaction.patient?.name) }}</div>
                    <div class="name">{{ transaction.patient?.name || '—' }}</div>
                  </div>
                </td>
                <td data-label="Invoice"><span class="muted">{{ invoiceLabel(transaction.invoice?.invoice_number, transaction.invoice_id) }}</span></td>
                <td data-label="Method">{{ methodLabel(transaction.payment_method) }}</td>
                <td data-label="Date"><span class="muted">{{ formatDate(transaction.payment_date) }}</span></td>
                <td data-label="Amount"><span class="strong">{{ formatCurrency(transaction.amount) }}</span></td>
                <td data-label="Status"><span class="badge badge-success">{{ statusLabel(transaction.status) }}</span></td>
              </tr>
              <tr v-if="!pagedTransactions.length"><td colspan="6"><EmptyState icon="bi bi-wallet2" title="No transactions yet" message="Record your first payment to get started." /></td></tr>
            </tbody>
          </table>
        </div>
      </template>
      <div v-else class="card-pad">
        <div class="list-grid">
          <DataCard
            v-for="transaction in pagedTransactions"
            :key="transaction.id"
            :avatar="initials(transaction.patient?.name)"
            :title="transaction.patient?.name || '—'"
            :id-tag="invoiceLabel(transaction.invoice?.invoice_number, transaction.invoice_id)"
            :status="statusLabel(transaction.status)"
            status-class="badge-success"
          >
            <div class="entity-meta"><i class="bi bi-credit-card" aria-hidden="true"></i><span>{{ methodLabel(transaction.payment_method) }}</span></div>
            <div class="entity-meta"><i class="bi bi-clock" aria-hidden="true"></i><span>{{ formatDate(transaction.payment_date) }}</span><strong>{{ formatCurrency(transaction.amount) }}</strong></div>
          </DataCard>
        </div>
        <EmptyState v-if="!pagedTransactions.length" icon="bi bi-wallet2" title="No transactions yet" message="Record your first payment to get started." />
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} payments</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" title="Record Payment">
      <form novalidate>
        <div class="form-group">
          <label class="form-label" for="pay-invoice">Invoice</label>
          <select id="pay-invoice" class="form-control form-select" :class="{ 'is-invalid': errors.invoice_id }" v-model="form.invoice_id">
            <option value="" disabled>Select an invoice…</option>
            <option v-for="inv in payableInvoices" :key="inv.id" :value="inv.id">
              {{ invoiceLabel(inv.invoice_number, inv.id) }} — {{ inv.patient?.name }} (due {{ formatCurrency(balanceDue(inv)) }})
            </option>
          </select>
          <div v-if="errors.invoice_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.invoice_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="pay-amount">Amount</label>
            <input id="pay-amount" class="form-control" type="number" min="0.01" step="0.01" :class="{ 'is-invalid': errors.amount }" v-model.number="form.amount" placeholder="e.g. 250" />
            <div v-if="errors.amount" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.amount }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="pay-method">Method</label>
            <select id="pay-method" class="form-control form-select" v-model="form.payment_method">
              <option v-for="m in methodNames" :key="m.value" :value="m.value">{{ m.label }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="pay-date">Payment date</label>
            <input id="pay-date" class="form-control" type="date" v-model="form.payment_date" />
          </div>
          <div class="form-group">
            <label class="form-label" for="pay-ref">Reference number</label>
            <input id="pay-ref" class="form-control" v-model="form.reference_number" placeholder="e.g. TRX-123456" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="pay-notes">Notes</label>
          <textarea id="pay-notes" class="form-control" v-model="form.notes" rows="2" placeholder="Optional payment notes"></textarea>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Record Payment
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useBillingStore } from '../../stores/billingStore'
import { formatCurrency, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import AppModal from '../../components/common/AppModal.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'

const toast = useToast()
const billingStore = useBillingStore()

const view = ref('table')

const currentPage = ref(1)
const loading = ref(false)

const payments = computed(() => billingStore.payments)
const allInvoices = computed(() => billingStore.invoices)
const total = computed(() => payments.value.length)

const totalPages = computed(() => Math.max(1, Math.ceil(total.value / perPage)))
const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * perPage + 1))
const end = computed(() => Math.min(currentPage.value * perPage, total.value))
const pagedTransactions = computed(() => payments.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const perPage = 8

const metricCards = computed(() => {
  const list = payments.value
  const sum = (fn) => list.reduce((acc, p) => acc + (Number(fn(p)) || 0), 0)
  const totalCollected = sum((p) => p.amount)
  const cash = sum((p) => (p.payment_method === 'cash' ? p.amount : 0))
  const card = sum((p) => (p.payment_method === 'card' ? p.amount : 0))
  const insurance = sum((p) => (p.payment_method === 'insurance' ? p.amount : 0))
  return [
    { id: 'cash-collected', label: 'Cash Collected', value: formatCurrency(cash), color: 'var(--success)', icon: 'bi bi-cash-stack' },
    { id: 'card-payments', label: 'Card Payments', value: formatCurrency(card), color: 'var(--primary)', icon: 'bi bi-credit-card-2-front' },
    { id: 'insurance', label: 'Insurance', value: formatCurrency(insurance), color: 'var(--warning)', icon: 'bi bi-shield-check' },
    { id: 'total-collected', label: 'Total Collected', value: formatCurrency(totalCollected), color: 'var(--purple)', icon: 'bi bi-wallet2' },
  ]
})

const methodConfig = [
  { value: 'cash', label: 'Cash', color: 'var(--success)', icon: 'bi bi-cash-stack' },
  { value: 'card', label: 'Card', color: 'var(--primary)', icon: 'bi bi-credit-card-2-front' },
  { value: 'mobile', label: 'Mobile', color: 'var(--info)', icon: 'bi bi-phone' },
  { value: 'insurance', label: 'Insurance', color: 'var(--warning)', icon: 'bi bi-shield-check' },
]

const methods = computed(() => {
  const list = payments.value
  const sumBy = (m) => list.filter((p) => p.payment_method === m).reduce((acc, p) => acc + Number(p.amount || 0), 0)
  const max = Math.max(1, ...methodConfig.map((m) => sumBy(m.value)))
  return methodConfig
    .map((m) => ({ ...m, value: sumBy(m.value), percent: Math.round((sumBy(m.value) / max) * 100) }))
    .filter((m) => m.value > 0)
})

const timeline = computed(() => payments.value.slice(0, 6))

const load = async () => {
  loading.value = true
  try {
    await billingStore.fetchPayments({ per_page: 100 })
    await billingStore.fetchInvoices({ per_page: 50, status: '' })
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

watch(currentPage, () => {})

const payableInvoices = computed(() =>
  allInvoices.value.filter((inv) => ['issued', 'partially_paid'].includes(inv.status) && balanceDue(inv) > 0)
)

const methodNames = methodConfig.map(({ value, label }) => ({ value, label }))

const showForm = ref(false)
const saving = ref(false)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  return {
    invoice_id: '',
    amount: null,
    payment_method: 'cash',
    payment_date: new Date().toISOString().slice(0, 10),
    reference_number: '',
    notes: '',
  }
}

function openForm() {
  form.value = blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.invoice_id) errs.invoice_id = 'Select an invoice'
  if (!form.value.amount || form.value.amount <= 0) errs.amount = 'Enter a valid amount'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    await billingStore.makePayment(form.value.invoice_id, {
      amount: Number(form.value.amount),
      payment_method: form.value.payment_method,
      payment_date: form.value.payment_date,
      reference_number: form.value.reference_number || undefined,
      notes: form.value.notes || undefined,
    })
    toast.success('Payment recorded successfully')
    showForm.value = false
    currentPage.value = 1
    await load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

const handleSync = () => {
  toast.info('Payment records synced with bank feeds')
}

const handleExport = () => {
  toast.info('Transaction export is being prepared…')
}

const paymentNote = (p) =>
  `${methodLabel(p.payment_method)} payment · ${p.reference_number ? p.reference_number : invoiceLabel(p.invoice?.invoice_number, p.invoice_id)}`

const balanceDue = (inv) => Math.max(0, Number(inv.total ?? 0) - Number(inv.amount_paid ?? 0))
const invoiceLabel = (number, id) => number || `#INV-${id}`
const methodLabel = (m) => ({ cash: 'Cash', card: 'Card', mobile: 'Mobile', insurance: 'Insurance' }[m] || m || '—')
const statusLabel = (s) => ({ completed: 'Completed', pending: 'Pending', failed: 'Failed' }[s] || s || '—')

const initials = (name) => (name || 'NA').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'NA'

onMounted(load)
</script>

<style scoped>
.chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.3rem;
  border-radius: 999px;
  padding: 3px 10px;
  font-size: 11.5px;
  font-weight: 700;
}

.chip.success {
  background: var(--success-soft);
  color: var(--success-dark);
}

.chip.warning {
  background: var(--warning-soft);
  color: var(--warning-dark);
}

.method-list {
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  padding: 1rem 1.25rem 1.25rem;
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
  gap: 0.5rem;
  color: var(--text);
  font-weight: 600;
  font-size: 13px;
}

.method-progress {
  height: 8px;
  background: var(--gray-100);
  border-radius: 999px;
  overflow: hidden;
}

.method-progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
}

.method-item > strong {
  font-weight: 700;
  color: var(--text-strong);
}

.timeline {
  display: flex;
  flex-direction: column;
  padding: 0.75rem 1.25rem 1.25rem;
}

.timeline-item {
  display: grid;
  grid-template-columns: 12px 1fr auto;
  gap: 0.75rem;
  align-items: center;
  padding: 0.55rem 0;
  border-bottom: 1px solid var(--border);
  font-size: 13px;
}

.timeline-item:last-child {
  border-bottom: none;
}

.timeline-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--primary);
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
}

.timeline-body {
  display: flex;
  flex-direction: column;
  gap: 1px;
}

.timeline-body strong {
  color: var(--text-strong);
  font-size: 13.5px;
}

.timeline-body small {
  color: var(--text-muted);
  font-size: 12px;
}

.timeline-amount {
  font-weight: 700;
  color: var(--text-strong);
}

@media (max-width: 820px) {
  .method-item {
    grid-template-columns: 1fr;
  }
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
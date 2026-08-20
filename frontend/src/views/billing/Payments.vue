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

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="billing-payments-card-order" />

      <div class="split-2">
        <div class="card">
          <div class="card-head">
            <div><h3>Payment Methods</h3><div class="sub">Collection share by method</div></div>
            <span class="chip success">Updated today</span>
          </div>
          <div v-if="methods.length" class="method-list">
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
          <div v-else class="empty-pad"><EmptyState icon="bi bi-credit-card-2-front" title="No payment data" message="Record payments to see collection by method." /></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Payment Timeline</h3><div class="sub">Latest activity</div></div>
            <span class="chip warning">This week</span>
          </div>
          <div v-if="timeline.length" class="timeline">
            <div class="timeline-item" v-for="payment in timeline" :key="payment.id">
              <div class="timeline-dot" aria-hidden="true"></div>
              <div class="timeline-body">
                <strong>{{ payment.patient }}</strong>
                <small>{{ payment.note }}</small>
              </div>
              <div class="timeline-amount">{{ formatCurrency(payment.amount) }}</div>
            </div>
          </div>
          <div v-else class="empty-pad"><EmptyState icon="bi bi-clock-history" title="No activity" message="Recent payments will appear here." /></div>
        </div>
      </div>

      <div class="card mt-3">
        <div class="card-head">
          <div><h3>Recent Transactions</h3><div class="sub">Latest payment entries</div></div>
          <div class="card-head-actions">
            <button class="btn btn-ghost btn-sm" type="button" @click="handleExport"><i class="bi bi-download" aria-hidden="true"></i> Export</button>
            <DateFilter v-model="dateFilter" @update:model-value="currentPage = 1" />
            <ViewToggle v-model="view" storage-key="payments" />
          </div>
        </div>
        <template v-if="view === 'table'">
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
                <tr v-for="transaction in pagedTransactions" :key="transaction.id">
                  <td data-label="Patient">
                    <div class="cell-user">
                      <div class="avatar sm">{{ initials(transaction.patient) }}</div>
                      <div class="name">{{ transaction.patient }}</div>
                    </div>
                  </td>
                  <td data-label="Invoice"><span class="muted">#INV-{{ transaction.invoice_id ?? transaction.id }}</span></td>
                  <td data-label="Method">{{ transaction.method }}</td>
                  <td data-label="Time"><span class="muted">{{ formatDateTime(transaction.date ?? transaction.created_at) }}</span></td>
                  <td data-label="Amount"><span class="strong">{{ formatCurrency(transaction.amount ?? transaction.total) }}</span></td>
                  <td data-label="Status"><span class="badge" :class="badgeClass(transaction.status)">{{ transaction.status }}</span></td>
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
              :avatar="initials(transaction.patient)"
              :title="transaction.patient"
              :id-tag="`Invoice #INV-${transaction.invoice_id ?? transaction.id}`"
              :status="transaction.status"
              :status-class="badgeClass(transaction.status)"
            >
              <div class="entity-meta"><i class="bi bi-credit-card" aria-hidden="true"></i><span>{{ transaction.method }}</span></div>
              <div class="entity-meta"><i class="bi bi-clock" aria-hidden="true"></i><span>{{ formatDateTime(transaction.date ?? transaction.created_at) }}</span><strong>{{ formatCurrency(transaction.amount ?? transaction.total) }}</strong></div>
            </DataCard>
          </div>
          <EmptyState v-if="!pagedTransactions.length" icon="bi bi-wallet2" title="No transactions yet" message="Record your first payment to get started." />
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} payments</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </div>
    </template>

    <!-- Record payment modal -->
    <AppModal v-model="showForm" title="Record Payment">
      <form novalidate @submit.prevent="save">
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="pay-patient">Patient</label>
            <input id="pay-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah Johnson" />
            <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="pay-amount">Amount</label>
            <input id="pay-amount" class="form-control" type="number" min="0" step="0.01" :class="{ 'is-invalid': errors.amount }" v-model.number="form.amount" placeholder="e.g. 250" />
            <div v-if="errors.amount" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.amount }}</div>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="pay-method">Method</label>
            <select id="pay-method" class="form-control form-select" v-model="form.method">
              <option v-for="m in methodNames" :key="m" :value="m">{{ m }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="pay-status">Status</label>
            <select id="pay-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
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
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import AppModal from '../../components/common/AppModal.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { toDateKey, formatCurrency, formatDateTime, toNumber, getInitials } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import { getPayments, createPayment } from '../../services/billingService'

const toast = useToast()

const view = ref('table')
const currentPage = ref(1)
const dateFilter = ref('')
const perPage = 8

const loading = ref(false)
const error = ref('')
const payments = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    payments.value = toList(await getPayments())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const byMethod = computed(() => {
  const map = {}
  const colors = { Card: 'var(--primary)', Cash: 'var(--success)', Insurance: 'var(--warning)', 'Bank Transfer': 'var(--info)' }
  const icons = { Card: 'bi bi-credit-card-2-front', Cash: 'bi bi-cash-stack', Insurance: 'bi bi-shield-check', 'Bank Transfer': 'bi bi-bank' }
  payments.value.forEach((p) => {
    const key = p.method || 'Other'
    map[key] = map[key] || { name: key, value: 0, color: colors[key] || 'var(--gray-400)', icon: icons[key] || 'bi bi-wallet2' }
    map[key].value += toNumber(p.amount ?? p.total)
  })
  return Object.values(map)
})

const totalCollected = computed(() => payments.value.reduce((s, p) => s + toNumber(p.amount ?? p.total), 0))
const cardTotal = computed(() => byMethod.value.find((m) => m.name === 'Card')?.value ?? 0)
const cashTotal = computed(() => byMethod.value.find((m) => m.name === 'Cash')?.value ?? 0)
const insuranceTotal = computed(() => byMethod.value.find((m) => m.name === 'Insurance')?.value ?? 0)

const metricCards = computed(() => [
  { id: 'total-collected', label: 'Total Collected', value: totalCollected.value ? formatCurrency(totalCollected.value) : '—', icon: 'bi bi-wallet2', color: 'var(--primary)' },
  { id: 'cash', label: 'Cash Collected', value: cashTotal.value ? formatCurrency(cashTotal.value) : '—', icon: 'bi bi-cash-stack', color: 'var(--success)' },
  { id: 'card', label: 'Card Payments', value: cardTotal.value ? formatCurrency(cardTotal.value) : '—', icon: 'bi bi-credit-card-2-front', color: 'var(--info)' },
  { id: 'insurance', label: 'Insurance', value: insuranceTotal.value ? formatCurrency(insuranceTotal.value) : '—', icon: 'bi bi-shield-check', color: 'var(--warning)' },
])

const methods = computed(() => {
  const total = byMethod.value.reduce((s, m) => s + m.value, 0) || 1
  return byMethod.value.map((m) => ({ ...m, percent: Math.round((m.value / total) * 100) }))
})

const timeline = computed(() =>
  payments.value.slice(0, 6).map((p) => ({
    id: p.id,
    patient: p.patient,
    note: `${p.method} payment ${String(p.status).toLowerCase()}`,
    amount: p.amount ?? p.total,
  }))
)

const filtered = computed(() =>
  payments.value.filter((t) => {
    const matchDate = !dateFilter.value || toDateKey(t.date ?? t.created_at) === dateFilter.value
    return matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedTransactions = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const statuses = ['Approved', 'Pending', 'Failed']
const methodNames = ['Card', 'Cash', 'Insurance', 'Bank Transfer']

const showForm = ref(false)
const saving = ref(false)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  return { patient: '', amount: null, method: methodNames[0], status: 'Approved' }
}

function openForm() {
  form.value = blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient.trim()) errs.patient = 'Patient name is required'
  if (!form.value.amount || form.value.amount <= 0) errs.amount = 'Enter a valid amount'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    await createPayment({
      patient: form.value.patient,
      amount: form.value.amount,
      method: form.value.method,
      status: form.value.status,
    })
    toast.success('Payment recorded successfully')
    showForm.value = false
    currentPage.value = 1
    await fetchAll()
  } catch (e) {
    errors.value = mapServerErrors(e)
  } finally {
    saving.value = false
  }
}

const handleSync = () => fetchAll()

const handleExport = () => window.print()

const initials = (name) => getInitials(name || '?')

const badgeClass = (status) => {
  if (status === 'Approved') return 'badge-success'
  if (status === 'Pending') return 'badge-warning'
  return 'badge-danger'
}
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
  box-shadow: 0 0 0 4px rgba(2, 132, 199, 0.12);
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

.empty-pad {
  padding: 1rem 1.25rem 1.25rem;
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
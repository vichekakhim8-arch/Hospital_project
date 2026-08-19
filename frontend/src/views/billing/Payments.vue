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
        <div class="method-list">
          <div class="method-item" v-for="method in methods" :key="method.name">
            <div class="method-label">
              <i :class="method.icon" aria-hidden="true"></i>
              <span>{{ method.name }}</span>
            </div>
            <div class="method-progress">
              <span :style="{ width: method.percent + '%', background: method.color }" aria-hidden="true"></span>
            </div>
            <strong>{{ method.value }}</strong>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Payment Timeline</h3><div class="sub">Latest activity</div></div>
          <span class="chip warning">This week</span>
        </div>
        <div class="timeline">
          <div class="timeline-item" v-for="payment in timeline" :key="payment.id">
            <div class="timeline-dot" aria-hidden="true"></div>
            <div class="timeline-body">
              <strong>{{ payment.patient }}</strong>
              <small>{{ payment.note }}</small>
            </div>
            <div class="timeline-amount">{{ payment.amount }}</div>
          </div>
        </div>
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
                <td data-label="Invoice"><span class="muted">#INV-{{ transaction.id }}</span></td>
                <td data-label="Method">{{ transaction.method }}</td>
                <td data-label="Time"><span class="muted">{{ transaction.time }}</span></td>
                <td data-label="Amount"><span class="strong">{{ transaction.amount }}</span></td>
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
            :id-tag="`Invoice #INV-${transaction.id}`"
            :status="transaction.status"
            :status-class="badgeClass(transaction.status)"
          >
            <div class="entity-meta"><i class="bi bi-credit-card" aria-hidden="true"></i><span>{{ transaction.method }}</span></div>
            <div class="entity-meta"><i class="bi bi-clock" aria-hidden="true"></i><span>{{ transaction.time }}</span><strong>{{ transaction.amount }}</strong></div>
          </DataCard>
        </div>
        <EmptyState v-if="!pagedTransactions.length" icon="bi bi-wallet2" title="No transactions yet" message="Record your first payment to get started." />
      </div>

      <div class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} payments</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <!-- Record payment modal -->
    <AppModal v-model="showForm" title="Record Payment">
      <form novalidate>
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
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import AppModal from '../../components/common/AppModal.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const view = ref('table')

const currentPage = ref(1)
const dateFilter = ref('')
const perPage = 8

const summary = ref([
  { label: 'Cash Collected', value: '$12,480', color: 'var(--success)', icon: 'bi bi-cash-stack' },
  { label: 'Card Payments', value: '$18,320', color: 'var(--primary)', icon: 'bi bi-credit-card-2-front' },
  { label: 'Insurance', value: '$9,610', color: 'var(--warning)', icon: 'bi bi-shield-check' },
  { label: 'Refunds', value: '$1,260', color: 'var(--danger)', icon: 'bi bi-arrow-counterclockwise' },
])

const metricCards = computed(() =>
  summary.value.map((item) => ({
    id: item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    label: item.label,
    value: item.value,
    icon: item.icon,
    color: item.color,
  }))
)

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

const filtered = computed(() =>
  transactions.value.filter((t) => {
    const matchDate = !dateFilter.value || toDateKey(t.time) === dateFilter.value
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

function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    const id = Math.max(1000, ...transactions.value.map((x) => x.id)) + 1
    const time = new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    const amount = '$' + Number(form.value.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    transactions.value.unshift({ id, patient: form.value.patient, method: form.value.method, time, amount, status: form.value.status })
    toast.success('Payment recorded successfully')
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

const handleSync = () => {
  toast.info('Payment records synced with bank feeds')
}

const handleExport = () => {
  toast.info('Transaction export is being prepared…')
}

const initials = (name) => name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()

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
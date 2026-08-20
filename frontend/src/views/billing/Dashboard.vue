<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-receipt" aria-hidden="true"></i>
          New Invoice
        </button>
      </template>
    </DashboardHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="billing-dashboard-card-order" />

      <div class="split-2">
        <div class="card">
          <div class="card-head">
            <div><h3>Revenue Trend</h3><div class="sub">Last 7 months</div></div>
            <span v-if="trend >= 0" class="chip success">+{{ trend }}%</span>
            <span v-else class="chip warning">{{ trend }}%</span>
          </div>
          <div v-if="revenueBars.length" class="mini-chart">
            <div v-for="item in revenueBars" :key="item.label" class="bar-group">
              <span class="bar" :style="{ height: item.value + '%' }" aria-hidden="true"></span>
              <small>{{ item.label }}</small>
            </div>
          </div>
          <div v-else class="empty-pad"><EmptyState icon="bi bi-graph-up" title="No revenue data" message="Invoicing data will appear here once available." /></div>
        </div>

        <div class="card">
          <div class="card-head">
            <div><h3>Outstanding</h3><div class="sub">Accounts requiring attention</div></div>
            <span class="chip warning">{{ outstanding.length }} accounts</span>
          </div>
          <div v-if="outstanding.length" class="stack-list">
            <div class="stack-item" v-for="item in outstanding" :key="item.name">
              <div class="stack-user">
                <div class="avatar sm">{{ initials(item.name) }}</div>
                <div>
                  <strong>{{ item.name }}</strong>
                  <small>{{ item.date }}</small>
                </div>
              </div>
              <div class="amount-block">
                <span>{{ formatCurrency(item.amount) }}</span>
                <small>{{ item.status }}</small>
              </div>
            </div>
          </div>
          <div v-else class="empty-pad"><EmptyState icon="bi bi-check2-circle" title="Nothing outstanding" message="No unpaid invoices right now." /></div>
        </div>
      </div>

      <div class="card mt-3">
        <div class="card-head">
          <div><h3>Recent Invoices</h3><div class="sub">Latest billing activity</div></div>
          <router-link to="/admin/billing/invoices" class="btn btn-ghost btn-sm">View all</router-link>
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
              <tr v-for="invoice in recentInvoices" :key="invoice.id">
                <td data-label="Invoice"><span class="muted">#INV-{{ invoice.id }}</span></td>
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ initials(invoice.patient) }}</div>
                    <div class="name">{{ invoice.patient }}</div>
                  </div>
                </td>
                <td data-label="Created"><span class="muted">{{ formatDate(invoice.date) }}</span></td>
                <td data-label="Amount"><span class="strong">{{ formatCurrency(invoice.amount) }}</span></td>
                <td data-label="Method">{{ invoice.method }}</td>
                <td data-label="Status"><span class="badge" :class="badgeClass(invoice.status)">{{ invoice.status }}</span></td>
              </tr>
              <tr v-if="!recentInvoices.length"><td colspan="6"><EmptyState icon="bi bi-receipt" title="No invoices yet" message="Create your first invoice to get started." /></td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </template>

    <!-- New invoice modal -->
    <AppModal v-model="showForm" title="New Invoice">
      <form novalidate @submit.prevent="save">
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="inv-patient">Patient</label>
            <input id="inv-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah Johnson" />
            <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-amount">Amount</label>
            <input id="inv-amount" class="form-control" type="number" min="0" step="0.01" :class="{ 'is-invalid': errors.amount }" v-model.number="form.amount" placeholder="e.g. 250" />
            <div v-if="errors.amount" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.amount }}</div>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="inv-method">Payment method</label>
            <select id="inv-method" class="form-control form-select" v-model="form.method">
              <option v-for="m in methods" :key="m" :value="m">{{ m }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-status">Status</label>
            <select id="inv-status" class="form-control form-select" v-model="form.status">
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
          Create Invoice
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel, formatCurrency, formatDate, toNumber, getInitials } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import AppModal from '../../components/common/AppModal.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getBillingDashboard } from '../../services/dashboardService'
import { getInvoices, getPayments, createInvoice } from '../../services/billingService'

const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Financial overview — ${getTodayLabel()}`)

const selectedRange = ref('This Month')

const loading = ref(false)
const error = ref('')
const stats = ref({})
const invoices = ref([])
const payments = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    const dashRes = await getBillingDashboard()
    stats.value = dashRes?.stats ?? dashRes?.data?.stats ?? dashRes ?? {}
    invoices.value = toList(dashRes?.invoices ?? (await getInvoices()))
    const payRes = await getPayments()
    payments.value = toList(payRes)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const totalInvoiced = computed(() => invoices.value.reduce((s, i) => s + toNumber(i.amount ?? i.total), 0))
const collected = computed(() =>
  payments.value.length
    ? payments.value.reduce((s, p) => s + toNumber(p.amount ?? p.total), 0)
    : toNumber(stats.value.collected ?? stats.value.total_paid ?? stats.value.totalCollected)
)
const pendingAmt = computed(() => invoices.value.filter((i) => String(i.status).toLowerCase() === 'pending').reduce((s, i) => s + toNumber(i.amount ?? i.total), 0))
const overdueAmt = computed(() => invoices.value.filter((i) => String(i.status).toLowerCase() === 'overdue').reduce((s, i) => s + toNumber(i.amount ?? i.total), 0))
const overdueCount = computed(() => invoices.value.filter((i) => String(i.status).toLowerCase() === 'overdue').length)

const statCards = [
  { id: 'total-invoiced', label: 'Total Invoiced', key: 'invoiced', icon: 'bi bi-currency-dollar', color: 'var(--primary)', group: 'Revenue' },
  { id: 'collected', label: 'Collected', key: 'collected', icon: 'bi bi-check2-circle', color: 'var(--success)', group: 'Collections' },
  { id: 'pending', label: 'Pending', key: 'pending', icon: 'bi bi-hourglass-split', color: 'var(--warning)', group: 'Collections' },
  { id: 'overdue', label: 'Overdue', key: 'overdue', icon: 'bi bi-exclamation-octagon', color: 'var(--danger)', group: 'Collections' },
]

const metricCards = computed(() => {
  const values = {
    invoiced: totalInvoiced.value ? formatCurrency(totalInvoiced.value) : '—',
    collected: collected.value ? formatCurrency(collected.value) : '—',
    pending: pendingAmt.value ? formatCurrency(pendingAmt.value) : '—',
    overdue: overdueAmt.value ? formatCurrency(overdueAmt.value) : '—',
  }
  return statCards.map((c) => ({ ...c, value: values[c.key], sub: c.key === 'overdue' ? `${overdueCount.value} accounts` : '' }))
})

const revenueBars = computed(() => {
  const months = []
  const now = new Date()
  for (let i = 6; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    months.push({ key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`, label: d.toLocaleString('en-US', { month: 'short' }), value: 0 })
  }
  invoices.value.forEach((inv) => {
    const d = inv.date ? new Date(inv.date) : null
    if (!d || isNaN(d)) return
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const m = months.find((x) => x.key === key)
    if (m) m.value += toNumber(inv.amount ?? inv.total)
  })
  const max = Math.max(1, ...months.map((m) => m.value))
  return months.map((m) => ({ label: m.label, value: Math.round((m.value / max) * 100), has: m.value > 0 }))
})

const trend = computed(() => {
  const vals = revenueBars.value.map((m) => m.value)
  if (vals.length < 2 || !vals.some((v) => v > 0)) return 0
  return vals[vals.length - 1] - vals[vals.length - 2]
})

const outstanding = computed(() =>
  invoices.value
    .filter((i) => !['paid', 'completed'].includes(String(i.status).toLowerCase()))
    .slice(0, 4)
    .map((i) => ({
      name: i.patient,
      date: i.due_date ? `Due ${formatDate(i.due_date)}` : `Created ${formatDate(i.date)}`,
      amount: i.amount ?? i.total,
      status: i.status,
    }))
)

const recentInvoices = computed(() => invoices.value.slice(0, 6))

const methods = ['Card', 'Cash', 'Insurance', 'Bank Transfer']
const statuses = ['Paid', 'Pending', 'Overdue']

const showForm = ref(false)
const saving = ref(false)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  return { patient: '', amount: null, method: methods[0], status: 'Pending' }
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
    const res = await createInvoice({
      patient: form.value.patient,
      amount: form.value.amount,
      method: form.value.method,
      status: form.value.status,
    })
    const created = res?.data ?? res
    toast.success(`Invoice #INV-${created?.id ?? ''} created`)
    showForm.value = false
    await fetchAll()
  } catch (e) {
    errors.value = mapServerErrors(e)
  } finally {
    saving.value = false
  }
}

const handleExport = () => window.print()

const initials = (name) => getInitials(name || '?')

const badgeClass = (status) => {
  if (status === 'Paid') return 'badge-success'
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

.mini-chart {
  height: 200px;
  display: grid;
  grid-template-columns: repeat(7, minmax(0, 1fr));
  align-items: end;
  gap: 0.7rem;
  padding: 1rem 1.25rem 0.35rem;
}

.bar-group {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: end;
  gap: 0.45rem;
}

.bar {
  width: 100%;
  max-width: 28px;
  border-radius: 8px 8px 0 0;
  background: linear-gradient(180deg, rgba(2, 132, 199, 0.9), rgba(2, 132, 199, 0.45));
  min-height: 16px;
}

.bar-group small {
  font-size: 11px;
  color: var(--text-muted);
}

.stack-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem 1.25rem 1.25rem;
}

.stack-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface-2);
}

.stack-user {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.stack-user strong {
  display: block;
  font-size: 13.5px;
  color: var(--text-strong);
}

.stack-user small,
.amount-block small {
  color: var(--text-muted);
  font-size: 11.5px;
}

.amount-block {
  text-align: right;
}

.amount-block span {
  display: block;
  font-weight: 700;
  color: var(--text-strong);
}

.empty-pad {
  padding: 1rem 1.25rem 1.25rem;
}
</style>
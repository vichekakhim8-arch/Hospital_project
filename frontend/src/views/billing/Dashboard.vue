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

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="billing-dashboard-view"
    />

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="billing-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
    />

    <div class="split-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Revenue Trend</h3><div class="sub">Billings by month</div></div>
          <span v-if="revenueTrend.length" class="chip success">Last {{ revenueTrend.length }} months</span>
        </div>
        <LoadingState v-if="loadingReports" text="Loading revenue…" />
        <div v-else-if="revenueTrend.length" class="mini-chart">
          <div v-for="item in revenueTrend" :key="item.label" class="bar-group">
            <span class="bar" :style="{ height: item.value + '%' }" aria-hidden="true"></span>
            <small>{{ item.label }}</small>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-graph-up" title="No revenue data yet" message="Create invoices to see revenue trends." />
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Outstanding</h3><div class="sub">Unpaid invoices requiring attention</div></div>
          <span class="chip warning">{{ outstanding.length }} accounts</span>
        </div>
        <LoadingState v-if="loadingInvoices" text="Loading outstanding…" />
        <div v-else-if="outstanding.length" class="stack-list">
          <div class="stack-item" v-for="item in outstanding" :key="item.id">
            <div class="stack-user">
              <div class="avatar sm">{{ initials(item.patient?.name) }}</div>
              <div>
                <strong>{{ item.patient?.name || '—' }}</strong>
                <small>{{ invoiceLabel(item.invoice_number, item.id) }} · {{ formatDate(item.due_date) }}</small>
              </div>
            </div>
            <div class="amount-block">
              <span>{{ formatCurrency(balanceDue(item)) }}</span>
              <small>{{ statusLabel(item.status) }}</small>
            </div>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-check2-all" title="All settled" message="No outstanding invoices at the moment." />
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
            <tr v-for="invoice in invoices" :key="invoice.id">
              <td data-label="Invoice"><span class="muted">{{ invoiceLabel(invoice.invoice_number, invoice.id) }}</span></td>
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ initials(invoice.patient?.name) }}</div>
                  <div class="name">{{ invoice.patient?.name || '—' }}</div>
                </div>
              </td>
              <td data-label="Created"><span class="muted">{{ formatDate(invoice.invoice_date) }}</span></td>
              <td data-label="Amount"><span class="strong">{{ formatCurrency(invoice.total) }}</span></td>
              <td data-label="Method"><span class="muted">{{ invoice.payments?.[0]?.payment_method ? methodLabel(invoice.payments[0].payment_method) : '—' }}</span></td>
              <td data-label="Status"><span class="badge" :class="badgeClass(invoice.status)">{{ statusLabel(invoice.status) }}</span></td>
            </tr>
            <tr v-if="!invoices.length">
              <td colspan="6"><EmptyState icon="bi bi-receipt" title="No invoices yet" message="Create your first invoice to get started." /></td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <AppModal v-model="showForm" title="New Invoice">
      <form novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="inv-patient">Patient</label>
            <select id="inv-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
              <option value="" disabled>Select a patient…</option>
              <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }}</option>
            </select>
            <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-amount">Subtotal</label>
            <input id="inv-amount" class="form-control" type="number" min="0" step="0.01" :class="{ 'is-invalid': errors.subtotal }" v-model.number="form.subtotal" placeholder="e.g. 250" />
            <div v-if="errors.subtotal" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.subtotal }}</div>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="inv-discount">Discount</label>
            <input id="inv-discount" class="form-control" type="number" min="0" step="0.01" v-model.number="form.discount" placeholder="e.g. 10" />
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-tax">Tax %</label>
            <input id="inv-tax" class="form-control" type="number" min="0" max="100" step="0.01" v-model.number="form.tax_percent" placeholder="e.g. 10" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="inv-date">Invoice date</label>
            <input id="inv-date" class="form-control" type="date" v-model="form.invoice_date" />
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-due">Due date</label>
            <input id="inv-due" class="form-control" type="date" v-model="form.due_date" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="inv-notes">Notes</label>
          <textarea id="inv-notes" class="form-control" v-model="form.notes" rows="2" placeholder="Optional invoice notes"></textarea>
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
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { useBillingStore } from '../../stores/billingStore'
import { usePatientStore } from '../../stores/patientStore'
import { getGreeting, getTodayLabel, formatCurrency, formatDate } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import AppModal from '../../components/common/AppModal.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()
const auth = useAuthStore()
const billingStore = useBillingStore()
const patientStore = usePatientStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Financial overview — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const loadingReports = ref(false)
const loadingInvoices = ref(false)

const revenueReport = computed(() => billingStore.revenueReport)
const invoices = computed(() => billingStore.invoices)

const categories = computed(() => {
  const groups = [...new Set(metricCards.value.map((card) => card.group).filter(Boolean))]
  return ['All', ...groups]
})

const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const metricCards = computed(() => {
  const report = revenueReport.value
  const collected = report?.billing_revenue ?? 0
  const billed = report?.billing_total ?? 0
  return [
    {
      id: 'total-revenue',
      label: 'Total Revenue',
      value: formatCurrency(report?.total_revenue ?? 0),
      color: 'var(--primary)',
      icon: 'bi bi-currency-dollar',
      group: 'Revenue',
    },
    {
      id: 'collected',
      label: 'Collected',
      value: formatCurrency(collected),
      color: 'var(--success)',
      icon: 'bi bi-check2-circle',
      group: 'Collections',
    },
    {
      id: 'outstanding',
      label: 'Outstanding',
      value: formatCurrency(Math.max(0, billed - collected)),
      color: 'var(--warning)',
      icon: 'bi bi-hourglass-split',
      group: 'Collections',
    },
    {
      id: 'pharmacy-revenue',
      label: 'Pharmacy',
      value: formatCurrency(report?.pharmacy_revenue ?? 0),
      color: 'var(--purple)',
      icon: 'bi bi-capsule',
      group: 'Revenue',
    },
  ]
})

const revenueTrend = computed(() => {
  const reportInvoices = revenueReport.value?.invoices ?? []
  const months = new Map()
  for (const inv of reportInvoices) {
    const d = new Date(inv.invoice_date)
    if (isNaN(d)) continue
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    const label = d.toLocaleDateString('en-US', { month: 'short' })
    const entry = months.get(key) ?? { label, value: 0 }
    entry.value += Number(inv.amount_paid ?? 0)
    months.set(key, entry)
  }
  const max = Math.max(1, ...[...months.values()].map((m) => m.value))
  return [...months.values()].map((m) => ({ ...m, value: Math.max(4, Math.round((m.value / max) * 100)) }))
})

const outstanding = computed(() =>
  (revenueReport.value?.invoices ?? []).filter((i) => ['issued', 'partially_paid'].includes(i.status))
)

const loadDashboard = async () => {
  loadingReports.value = true
  loadingInvoices.value = true
  try {
    await billingStore.fetchRevenueReport()
    await billingStore.fetchInvoices({ per_page: 6 })
  } catch (error) {
    toast.error(error.message)
  } finally {
    loadingReports.value = false
    loadingInvoices.value = false
  }
}

watch(selectedRange, () => loadDashboard())

const patients = computed(() => patientStore.list)

const showForm = ref(false)
const saving = ref(false)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  const today = new Date().toISOString().slice(0, 10)
  return { patient_id: '', subtotal: null, discount: 0, tax_percent: 0, invoice_date: today, due_date: '', notes: '' }
}

function openForm() {
  form.value = blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Select a patient'
  if (!form.value.subtotal || form.value.subtotal <= 0) errs.subtotal = 'Enter a valid subtotal'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    await billingStore.addInvoice({
      patient_id: form.value.patient_id,
      subtotal: Number(form.value.subtotal),
      discount: Number(form.value.discount || 0),
      tax_percent: Number(form.value.tax_percent || 0),
      invoice_date: form.value.invoice_date,
      due_date: form.value.due_date || undefined,
      notes: form.value.notes,
    })
    toast.success('Invoice created successfully')
    showForm.value = false
    await loadDashboard()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

const handleExport = () => {
  toast.info('Invoice export is being prepared…')
}

const balanceDue = (invoice) => Math.max(0, Number(invoice.total ?? 0) - Number(invoice.amount_paid ?? 0))
const invoiceLabel = (number, id) => number || `#INV-${id}`
const statusLabel = (s) =>
  ({ draft: 'Draft', issued: 'Issued', partially_paid: 'Partially Paid', paid: 'Paid', cancelled: 'Cancelled' }[s] || s || '—')
const methodLabel = (m) => ({ cash: 'Cash', card: 'Card', mobile: 'Mobile', insurance: 'Insurance' }[m] || m || '—')

const badgeClass = (status) =>
  ({ paid: 'badge-success', issued: 'badge-warning', partially_paid: 'badge-info', draft: 'badge-muted', cancelled: 'badge-danger' }[status] || 'badge-muted')

const initials = (name) => (name || 'NA').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'NA'

onMounted(async () => {
  loadDashboard()
  try {
    await patientStore.fetchPatients({ per_page: 50 })
  } catch (error) {
    toast.error(error.message)
  }
})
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
  grid-template-columns: repeat(auto-fit, minmax(32px, 1fr));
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
  background: linear-gradient(180deg, rgba(37, 99, 235, 0.9), rgba(37, 99, 235, 0.45));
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
</style>
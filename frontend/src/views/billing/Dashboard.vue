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
          <div><h3>Revenue Trend</h3><div class="sub">Last 7 months</div></div>
          <span class="chip success">+12.4%</span>
        </div>
        <div class="mini-chart">
          <div v-for="item in revenueBars" :key="item.label" class="bar-group">
            <span class="bar" :style="{ height: item.value + '%' }" aria-hidden="true"></span>
            <small>{{ item.label }}</small>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Outstanding</h3><div class="sub">Accounts requiring attention</div></div>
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
            <tr v-if="!invoices.length"><td colspan="6"><EmptyState icon="bi bi-receipt" title="No invoices yet" message="Create your first invoice to get started." /></td></tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- New invoice modal -->
    <AppModal v-model="showForm" title="New Invoice">
      <form novalidate>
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
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import AppModal from '../../components/common/AppModal.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Financial overview — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const categories = computed(() => {
  const groups = [...new Set(metricCards.value.map((card) => card.group).filter(Boolean))]
  return ['All', ...groups]
})

const filteredCards = computed(() => {
  if (activeCategory.value === 'All') return metricCards.value
  return metricCards.value.filter((card) => card.group === activeCategory.value)
})

const stats = ref([
  { label: 'Total Revenue', value: '$48,260', color: 'var(--primary)', icon: 'bi bi-currency-dollar', group: 'Revenue' },
  { label: 'Collected', value: '$35,990', color: 'var(--success)', icon: 'bi bi-check2-circle', group: 'Collections' },
  { label: 'Pending', value: '$9,740', color: 'var(--warning)', icon: 'bi bi-hourglass-split', group: 'Collections' },
  { label: 'Refunds', value: '$1,530', color: 'var(--danger)', icon: 'bi bi-arrow-counterclockwise', group: 'Collections' },
])

const metricCards = computed(() =>
  stats.value.map((stat) => ({
    id: stat.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    label: stat.label,
    value: stat.value,
    icon: stat.icon,
    color: stat.color,
    group: stat.group,
  }))
)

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

function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    const id = Math.max(1000, ...invoices.value.map((x) => x.id)) + 1
    const date = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    const amount = '$' + Number(form.value.amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    invoices.value.unshift({ id, patient: form.value.patient, date, amount, method: form.value.method, status: form.value.status })
    toast.success(`Invoice #INV-${id} created`)
    saving.value = false
    showForm.value = false
  }, 400)
}

const handleExport = () => {
  toast.info('Invoice export is being prepared…')
}

const initials = (name) => name.split(' ').map(part => part[0]).slice(0, 2).join('').toUpperCase()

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
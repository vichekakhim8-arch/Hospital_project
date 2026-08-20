<template>
  <div class="page">
    <PageHeader title="Billing" subtitle="Invoices, payments and revenue tracking.">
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
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-billing-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by invoice # or patient…" label="Search invoices" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="onFilterChange">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ statusLabel(s) }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="billing" />
    </div>

    <!-- Table -->
    <div v-if="view === 'table'" class="card view-fade">
      <LoadingState v-if="billingStore.loading" text="Loading invoices…" :rows="4" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Patient</th>
              <th class="text-right">Total</th>
              <th class="text-right">Balance</th>
              <th>Due date</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="inv in billingStore.invoices" :key="inv.id">
              <td data-label="Invoice">
                <div class="cell-user">
                  <div class="avatar sm"><i class="bi bi-receipt" aria-hidden="true"></i></div>
                  <div>
                    <div class="name">{{ inv.invoice_number || `#${inv.id}` }}</div>
                    <div class="meta">{{ formatDateTime(inv.created_at) }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Patient">{{ inv.patient?.name || '—' }}</td>
              <td data-label="Total" class="text-right"><span class="strong">{{ formatCurrency(inv.total_amount) }}</span></td>
              <td data-label="Balance" class="text-right">
                <span class="strong" :class="{ 'text-success': (inv.balance_due ?? 0) <= 0 }">{{ formatCurrency(inv.balance_due ?? inv.total_amount - (inv.paid_amount || 0)) }}</span>
              </td>
              <td data-label="Due date"><span class="muted">{{ inv.due_date ? formatDate(inv.due_date) : '—' }}</span></td>
              <td data-label="Status"><span class="badge" :class="statusClass(inv.status)">{{ statusLabel(inv.status) }}</span></td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View invoice" @click="openView(inv)" />
                  <IconButton v-if="(inv.balance_due ?? inv.total_amount - (inv.paid_amount || 0)) > 0" icon="bi bi-cash-coin" label="Record payment" @click="openPayment(inv)" />
                  <IconButton icon="bi bi-pencil" label="Edit invoice" @click="openForm(inv)" />
                  <IconButton icon="bi bi-trash" label="Delete invoice" tone="danger" @click="openDelete(inv)" />
                </div>
              </td>
            </tr>
            <tr v-if="billingStore.invoices.length === 0">
              <td colspan="7">
                <EmptyState icon="bi bi-receipt" title="No invoices found" message="Try adjusting your search or filters.">
                  <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                </EmptyState>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Card view -->
    <div v-else class="list-grid view-fade">
      <LoadingState v-if="billingStore.loading" text="Loading invoices…" :rows="4" />
      <template v-else>
        <DataCard
          v-for="inv in billingStore.invoices"
          :key="inv.id"
          :avatar-icon="'bi bi-receipt'"
          :title="inv.invoice_number || `#${inv.id}`"
          :subtitle="inv.patient?.name || '—'"
          :status-class="statusClass(inv.status)"
          :status-label="statusLabel(inv.status)"
        >
          <div class="entity-meta"><i class="bi bi-cash-stack" aria-hidden="true"></i><span>Total</span><strong>{{ formatCurrency(inv.total_amount) }}</strong></div>
          <div class="entity-meta"><i class="bi bi-wallet2" aria-hidden="true"></i><span>Balance</span><strong>{{ formatCurrency(inv.balance_due ?? inv.total_amount - (inv.paid_amount || 0)) }}</strong></div>
          <div class="entity-meta"><i class="bi bi-calendar-event" aria-hidden="true"></i><span>Due</span><strong>{{ inv.due_date ? formatDate(inv.due_date) : '—' }}</strong></div>
          <template #actions>
            <div class="row-actions">
              <IconButton icon="bi bi-eye" label="View invoice" @click="openView(inv)" />
              <IconButton v-if="(inv.balance_due ?? inv.total_amount - (inv.paid_amount || 0)) > 0" icon="bi bi-cash-coin" label="Record payment" @click="openPayment(inv)" />
              <IconButton icon="bi bi-trash" label="Delete invoice" tone="danger" @click="openDelete(inv)" />
            </div>
          </template>
        </DataCard>
        <EmptyState v-if="billingStore.invoices.length === 0" icon="bi bi-receipt" title="No invoices found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </template>
    </div>

    <!-- Pagination -->
    <div v-if="billingStore.pagination.last_page > 1" class="card card-pad flex items-center table-footer">
      <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ billingStore.pagination.total }} invoices</span>
      <AppPagination :current-page="billingStore.pagination.current_page" :total-pages="billingStore.pagination.last_page" @change="goPage" />
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Invoice' : 'New Invoice'">
      <form @submit.prevent="saveInvoice" novalidate>
        <div class="form-group">
          <label class="form-label" for="b-patient">Patient</label>
          <select id="b-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
            <option value="">Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }} <template v-if="p.patient_number">(#{{ p.patient_number }})</template></option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="b-amount">Total amount ($)</label>
            <input id="b-amount" class="form-control" type="number" min="0" step="0.01" :class="{ 'is-invalid': errors.total_amount }" v-model.number="form.total_amount" />
            <div v-if="errors.total_amount" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.total_amount }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="b-due">Due date</label>
            <input id="b-due" class="form-control" type="date" v-model="form.due_date" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="b-status">Status</label>
            <select id="b-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statusOptions" :key="s" :value="s">{{ statusLabel(s) }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="b-method">Payment method</label>
            <select id="b-method" class="form-control form-select" v-model="form.payment_method">
              <option value="">—</option>
              <option v-for="m in paymentMethods" :key="m" :value="m">{{ statusLabel(m) }}</option>
            </select>
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveInvoice" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Create Invoice' }}
        </button>
      </template>
    </AppModal>

    <!-- Payment modal -->
    <AppModal v-model="showPayment" :title="`Record payment — ${paymentTarget?.invoice_number || ''}`">
      <div class="payment-summary" v-if="paymentTarget">
        <div class="payment-row"><span>Total due</span><strong>{{ formatCurrency(paymentTarget.total_amount) }}</strong></div>
        <div class="payment-row"><span>Outstanding</span><strong>{{ formatCurrency(outstanding(paymentTarget)) }}</strong></div>
      </div>
      <div class="form-group">
        <label class="form-label" for="pay-amount">Amount</label>
        <input id="pay-amount" class="form-control" type="number" min="0" step="0.01" v-model.number="paymentForm.amount" />
      </div>
      <div class="form-group">
        <label class="form-label" for="pay-method">Payment method</label>
        <select id="pay-method" class="form-control form-select" v-model="paymentForm.payment_method">
          <option v-for="m in paymentMethods" :key="m" :value="m">{{ statusLabel(m) }}</option>
        </select>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showPayment = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="confirmPayment" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-cash-coin" aria-hidden="true"></i>
          Record Payment
        </button>
      </template>
    </AppModal>

    <!-- View modal -->
    <AppModal v-model="showView" :title="viewing?.invoice_number || 'Invoice'">
      <LoadingState v-if="viewLoading" text="Loading invoice…" :rows="3" />
      <template v-else-if="viewing">
        <div class="flex items-center justify-between" style="margin-bottom: 0.85rem">
          <div>
            <div class="strong" style="font-size: 16px">{{ viewing.patient?.name || '—' }}</div>
            <div class="muted" style="font-size: 13px">Created {{ formatDateTime(viewing.created_at) }}</div>
          </div>
          <span class="badge" :class="statusClass(viewing.status)">{{ statusLabel(viewing.status) }}</span>
        </div>
        <div class="divider"></div>
        <table v-if="viewing.items?.length" class="data-table">
          <thead>
            <tr>
              <th>Description</th>
              <th class="text-right">Amount</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, i) in viewing.items" :key="i">
              <td>{{ item.description || '—' }}</td>
              <td class="text-right">{{ formatCurrency(item.amount ?? item.price) }}</td>
            </tr>
          </tbody>
        </table>
        <p v-else class="muted">No line items on this invoice.</p>
        <div class="divider"></div>
        <div class="invoice-totals">
          <div class="payment-row"><span>Total</span><strong>{{ formatCurrency(viewing.total_amount) }}</strong></div>
          <div class="payment-row"><span>Paid</span><strong>{{ formatCurrency(viewing.paid_amount || 0) }}</strong></div>
          <div class="payment-row"><span>Balance</span><strong>{{ formatCurrency(outstanding(viewing)) }}</strong></div>
        </div>
        <template v-if="viewing.payments?.length">
          <div class="divider"></div>
          <div class="profile-section">
            <h4>Payments</h4>
            <div v-for="p in viewing.payments" :key="p.id" class="result-row">
              <div class="strong">{{ formatCurrency(p.amount) }}</div>
              <div class="muted" style="font-size: 12.5px">{{ statusLabel(p.payment_method) }} &middot; {{ formatDateTime(p.paid_at || p.created_at) }}</div>
            </div>
          </div>
        </template>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete invoice?"
      :message="`This will permanently delete invoice ${deleteTarget?.invoice_number || `#${deleteTarget?.id}`}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useBillingStore } from '../../stores/billingStore'
import { usePatientStore } from '../../stores/patientStore'
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'

const toast = useToast()
const billingStore = useBillingStore()
const patientStore = usePatientStore()

const statusOptions = ['unpaid', 'partially_paid', 'paid', 'overdue', 'cancelled']
const paymentMethods = ['cash', 'card', 'mobile', 'insurance']

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const statusClass = (s) => {
  const v = String(s || '').toLowerCase()
  if (v === 'paid') return 'badge-success'
  if (v === 'unpaid') return 'badge-warning'
  if (v === 'partially_paid') return 'badge-info'
  if (v === 'overdue') return 'badge-danger'
  return 'badge-muted'
}

const view = ref('table')
const search = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const PER_PAGE = 20

const patients = ref([])

const saving = ref(false)
const viewLoading = ref(false)
const showForm = ref(false)
const showPayment = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const paymentTarget = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const form = ref(blankForm())
const paymentForm = ref({ amount: 0, payment_method: 'cash' })

function blankForm() {
  return { patient_id: '', total_amount: null, due_date: '', status: 'unpaid', payment_method: '' }
}

function outstanding(inv) {
  const total = Number(inv.total_amount || 0)
  const paid = Number(inv.paid_amount || 0)
  return Math.max(0, Number(inv.balance_due ?? total - paid))
}

function openForm(inv) {
  editing.value = inv ? inv.id : null
  form.value = inv
    ? {
        patient_id: inv.patient_id || inv.patient?.id || '',
        total_amount: inv.total_amount,
        due_date: inv.due_date ? inv.due_date.slice(0, 10) : '',
        status: inv.status || 'unpaid',
        payment_method: inv.payment_method || '',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

async function saveInvoice() {
  if (saving.value) return
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Please select a patient'
  if (!form.value.total_amount || form.value.total_amount <= 0) errs.total_amount = 'Enter a valid amount'
  errors.value = errs
  if (Object.keys(errs).length) return
  saving.value = true
  try {
    const payload = {
      patient_id: form.value.patient_id,
      total_amount: form.value.total_amount,
      due_date: form.value.due_date,
      status: form.value.status,
      payment_method: form.value.payment_method,
    }
    if (editing.value) {
      await billingStore.editInvoice(editing.value, payload)
      toast.success('Invoice updated successfully')
    } else {
      await billingStore.addInvoice(payload)
      toast.success('Invoice created')
    }
    showForm.value = false
    currentPage.value = 1
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openPayment(inv) {
  paymentTarget.value = inv
  paymentForm.value = { amount: outstanding(inv), payment_method: 'cash' }
  showPayment.value = true
}

async function confirmPayment() {
  if (saving.value) return
  if (!paymentForm.value.amount || paymentForm.value.amount <= 0) {
    toast.error('Enter a valid amount')
    return
  }
  saving.value = true
  try {
    await billingStore.makePayment(paymentTarget.value.id, {
      amount: paymentForm.value.amount,
      payment_method: paymentForm.value.payment_method,
    })
    toast.success('Payment recorded')
    showPayment.value = false
    paymentTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

async function openView(inv) {
  viewing.value = null
  showView.value = true
  viewLoading.value = true
  try {
    viewing.value = await billingStore.fetchInvoice(inv.id)
  } catch (error) {
    toast.error(error.message)
    viewing.value = inv
  } finally {
    viewLoading.value = false
  }
}

function openDelete(inv) {
  deleteTarget.value = inv
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await billingStore.removeInvoice(deleteTarget.value.id)
    toast.success('Invoice deleted')
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
}

const handleExport = () => {
  toast.info('Billing export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value))

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await billingStore.fetchInvoices({
      search: search.value,
      status: filterStatus.value,
      page: currentPage.value,
      per_page: PER_PAGE,
    })
  } catch (error) {
    toast.error(error.message)
  }
}

function goPage(page) {
  currentPage.value = page
  load()
}

let searchTimer = null
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    load()
  }, 300)
})

const loadFormData = async () => {
  try {
    await patientStore.fetchPatients({ per_page: 100, page: 1 })
    patients.value = patientStore.list
  } catch (error) {
    toast.error(error.message)
  }
}

onMounted(() => {
  load()
  loadFormData()
})

const start = computed(() => (billingStore.pagination.total === 0 ? 0 : (billingStore.pagination.current_page - 1) * billingStore.pagination.per_page + 1))
const end = computed(() => Math.min(billingStore.pagination.current_page * billingStore.pagination.per_page, billingStore.pagination.total))

const totalOutstanding = computed(() => billingStore.invoices.reduce((sum, inv) => sum + outstanding(inv), 0))
const unpaidCount = computed(() => billingStore.invoices.filter((inv) => ['unpaid', 'partially_paid', 'overdue'].includes(String(inv.status || '').toLowerCase())).length)
const revenueToday = computed(() => billingStore.invoices.filter((inv) => String(inv.status || '').toLowerCase() === 'paid').reduce((sum, inv) => sum + Number(inv.paid_amount || 0), 0))

const metricCards = computed(() => [
  { id: 'invoices', label: 'Invoices', value: billingStore.pagination.total, icon: 'bi bi-receipt', color: 'var(--primary)' },
  { id: 'outstanding', label: 'Outstanding', value: formatCurrency(totalOutstanding.value), icon: 'bi bi-wallet2', color: 'var(--warning)' },
  { id: 'unpaid', label: 'Unpaid', value: unpaidCount.value, icon: 'bi bi-hourglass-split', color: 'var(--danger)' },
  { id: 'collected', label: 'Collected', value: formatCurrency(revenueToday.value), icon: 'bi bi-cash-stack', color: 'var(--success)' },
])
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}

.text-success {
  color: var(--success) !important;
}

.payment-summary {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  background: var(--surface-2);
  border-radius: var(--radius-sm);
  padding: 0.7rem 0.9rem;
  margin-bottom: 1rem;
}

.payment-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
}

.payment-row strong {
  color: var(--text-strong);
}

.invoice-totals {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.profile-section h4 {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 4px;
}

.result-row {
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.55rem 0.75rem;
  margin-bottom: 0.45rem;
  background: var(--surface-2);
}
</style>
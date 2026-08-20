<template>
  <div class="page">
    <PageHeader title="Billing" subtitle="Invoices, payments and outstanding balances.">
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
      <SearchInput v-model="search" placeholder="Search by invoice, patient or method…" label="Search invoices" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="billing-invoices" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchBilling" />
      <template v-else-if="bills.length">
        <template v-if="view === 'table'">
          <div class="table-wrap">
            <table class="data-table responsive">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Patient</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="b in pagedBills" :key="b.id">
                  <td data-label="Invoice"><span class="muted">#INV-{{ b.id }}</span></td>
                  <td data-label="Patient">
                    <div class="cell-user">
                      <div class="avatar sm">{{ getInitials(patientOf(b)) }}</div>
                      <div class="name">{{ patientOf(b) }}</div>
                    </div>
                  </td>
                  <td data-label="Date"><span class="muted">{{ dateOf(b) }}</span></td>
                  <td data-label="Amount"><span class="strong">{{ formatCurrency(toNumber(b.amount)) }}</span></td>
                  <td data-label="Method">{{ methodOf(b) }}</td>
                  <td data-label="Status"><span class="badge" :class="statusClass(statusOf(b))">{{ statusOf(b) }}</span></td>
                  <td data-label="Actions">
                    <div class="row-actions justify-end">
                      <IconButton icon="bi bi-eye" label="View invoice" @click="openView(b)" />
                      <IconButton icon="bi bi-printer" label="Print invoice" @click="printInvoice(b)" />
                      <IconButton icon="bi bi-trash" label="Delete invoice" tone="danger" @click="openDelete(b)" />
                    </div>
                  </td>
                </tr>
                <tr v-if="pagedBills.length === 0">
                  <td colspan="7">
                    <EmptyState icon="bi bi-receipt" title="No invoices found" message="Try adjusting your search or filters.">
                      <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                    </EmptyState>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </template>

        <div v-else class="card-pad">
          <div class="list-grid">
            <DataCard
              v-for="b in pagedBills"
              :key="b.id"
              :avatar="getInitials(patientOf(b))"
              :title="patientOf(b)"
              :id-tag="`Invoice #INV-${b.id}`"
              :status="statusOf(b)"
              :status-class="statusClass(statusOf(b))"
            >
              <div class="entity-meta"><i class="bi bi-calendar3" aria-hidden="true"></i><span>{{ dateOf(b) }}</span></div>
              <div class="entity-meta"><i class="bi bi-credit-card" aria-hidden="true"></i><span>{{ methodOf(b) }}</span><strong>{{ formatCurrency(toNumber(b.amount)) }}</strong></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-eye" label="View invoice" @click="openView(b)" />
                  <IconButton icon="bi bi-printer" label="Print invoice" @click="printInvoice(b)" />
                  <IconButton icon="bi bi-trash" label="Delete invoice" tone="danger" @click="openDelete(b)" />
                </div>
              </template>
            </DataCard>
          </div>
          <EmptyState v-if="pagedBills.length === 0" icon="bi bi-receipt" title="No invoices found" message="Try adjusting your search or filters.">
            <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} invoices</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </template>

      <EmptyState v-else icon="bi bi-receipt" title="No invoices yet" message="Create your first invoice to get started.">
        <button class="btn btn-outline btn-sm" type="button" @click="openForm()">New Invoice</button>
      </EmptyState>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Invoice' : 'New Invoice'">
      <form @submit.prevent="saveInvoice" novalidate>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="form-group">
          <label class="form-label" for="b-patient">Patient</label>
          <input id="b-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah Johnson" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="b-date">Date</label>
            <input id="b-date" class="form-control" v-model="form.date" placeholder="e.g. 2026-08-18" />
          </div>
          <div class="form-group">
            <label class="form-label" for="b-amount">Amount ($)</label>
            <input id="b-amount" class="form-control" type="number" min="0" step="0.01" v-model.number="form.amount" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="b-method">Payment method</label>
            <select id="b-method" class="form-control form-select" v-model="form.method">
              <option v-for="m in methodOptions" :key="m" :value="m">{{ m }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="b-status">Status</label>
            <select id="b-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statusOptions" :key="s" :value="s">{{ s }}</option>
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

    <!-- View modal -->
    <AppModal v-model="showView" :title="`Invoice #INV-${viewing?.id || ''}`">
      <div v-if="viewing" class="view-grid">
        <div class="view-field">
          <span class="view-label">Patient</span>
          <span class="view-value">{{ patientOf(viewing) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Date</span>
          <span class="view-value">{{ dateOf(viewing) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Amount</span>
          <span class="view-value">{{ formatCurrency(toNumber(viewing.amount)) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Method</span>
          <span class="view-value">{{ methodOf(viewing) }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Status</span>
          <span class="view-value"><span class="badge" :class="statusClass(statusOf(viewing))">{{ statusOf(viewing) }}</span></span>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete invoice?"
      :message="`This will permanently delete invoice #INV-${deleteTarget?.id || ''} for ${deleteTarget ? patientOf(deleteTarget) : 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
      :loading="saving"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { getInvoices, createInvoice, updateInvoice, deleteInvoice, getPayments } from '../../services/billingService'
import { mapServerErrors } from '../../utils/validators.js'
import { formatCurrency, toNumber, getInitials, toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const search = ref('')
const filterStatus = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const view = ref('table')

const loading = ref(false)
const error = ref('')
const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const bills = ref([])
const payments = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchBilling() {
  loading.value = true
  error.value = ''
  try {
    bills.value = toList(await getInvoices())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  loadPayments()
}

async function loadPayments() {
  try {
    payments.value = toList(await getPayments())
  } catch {
    payments.value = []
  }
}

onMounted(fetchBilling)

const patientOf = (b) => b.patient || b.patient_name || b.patientName || '–'
const dateOf = (b) => b.date || b.issued_at || b.issuedAt || b.created_at || '–'
const methodOf = (b) => b.method || b.payment_method || b.paymentMethod || '–'
const statusOf = (b) => b.status || '–'

const statusOptions = computed(() => {
  const base = ['Paid', 'Pending', 'Overdue']
  const found = bills.value.map((b) => statusOf(b)).filter(Boolean)
  return [...new Set([...base, ...found])]
})

const methodOptions = computed(() => {
  const base = ['Card', 'Cash', 'Insurance']
  const found = bills.value.map((b) => methodOf(b)).filter(Boolean)
  return [...new Set([...base, ...found])]
})

const form = ref(blankForm())

function blankForm() {
  return { patient: '', date: '', amount: null, method: 'Card', status: 'Pending' }
}

function openForm(b) {
  editing.value = b ? b.id : null
  form.value = b
    ? {
        patient: patientOf(b),
        date: dateOf(b),
        amount: toNumber(b.amount),
        method: methodOf(b),
        status: statusOf(b),
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient || !form.value.patient.trim()) errs.patient = 'Patient name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveInvoice() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    const payload = {
      patient: form.value.patient,
      date: form.value.date,
      amount: form.value.amount ?? 0,
      payment_method: form.value.method,
      status: form.value.status,
    }
    if (editing.value) {
      await updateInvoice(editing.value, payload)
      toast.success('Invoice updated successfully')
    } else {
      await createInvoice(payload)
      toast.success('Invoice created successfully')
    }
    showForm.value = false
    await fetchBilling()
  } catch (e) {
    if (e.status === 422 && e.errors) errors.value = mapServerErrors(e.errors)
    else errors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}

function openView(b) {
  viewing.value = b
  showView.value = true
}

function printInvoice(b) {
  if (!b) return
  toast.info(`Printing invoice #INV-${b.id}…`)
}

function openDelete(b) {
  deleteTarget.value = b
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  if (saving.value) return
  saving.value = true
  try {
    await deleteInvoice(deleteTarget.value.id)
    toast.success(`Invoice #INV-${deleteTarget.value.id} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchBilling()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const handleExport = () => {
  if (!bills.value.length) {
    toast.info('No billing data to export')
    return
  }
  toast.info(`Exporting ${bills.value.length} invoice(s)…`)
}

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value || dateFilter.value))

const filtered = computed(() =>
  bills.value.filter((b) => {
    const q = search.value.toLowerCase()
    const matchSearch =
      !q ||
      String(b.id).includes(q) ||
      patientOf(b).toLowerCase().includes(q) ||
      methodOf(b).toLowerCase().includes(q)
    const matchStatus = !filterStatus.value || statusOf(b) === filterStatus.value
    const matchDate = !dateFilter.value || toDateKey(dateOf(b)) === dateFilter.value
    return matchSearch && matchStatus && matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedBills = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const isPaid = (b) => String(statusOf(b)).toLowerCase() === 'paid'
const revenue = computed(() => bills.value.reduce((sum, b) => sum + toNumber(b.amount), 0))
const collected = computed(() => bills.value.filter((b) => isPaid(b)).reduce((sum, b) => sum + toNumber(b.amount), 0))
const outstanding = computed(() => bills.value.filter((b) => !isPaid(b)).reduce((sum, b) => sum + toNumber(b.amount), 0))
const paymentsTotal = computed(() =>
  payments.value.reduce((sum, p) => sum + (toNumber(p.amount) || toNumber(p.total) || 0), 0)
)

const metricCards = computed(() => [
  { id: 'revenue', label: 'Revenue', value: bills.value.length ? formatCurrency(revenue.value) : '–', icon: 'bi bi-cash-stack', color: 'var(--primary)' },
  { id: 'collected', label: 'Collected', value: bills.value.length ? formatCurrency(collected.value) : '–', icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'outstanding', label: 'Outstanding', value: bills.value.length ? formatCurrency(outstanding.value) : '–', icon: 'bi bi-exclamation-circle', color: 'var(--warning)' },
  { id: 'payments', label: 'Payments', value: payments.value.length ? formatCurrency(paymentsTotal.value) : '–', icon: 'bi bi-credit-card', color: 'var(--teal)' },
])

const statusClass = (s) => {
  const key = String(s || '').toLowerCase()
  if (key === 'paid') return 'badge-success'
  if (key === 'pending') return 'badge-warning'
  if (key === 'overdue') return 'badge-danger'
  return 'badge-info'
}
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

.form-error {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--danger-soft);
  color: var(--danger);
  border-radius: var(--radius-sm);
  padding: 0.6rem 0.8rem;
  font-size: 13px;
  margin-bottom: 0.9rem;
}

/* View modal */
.view-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.view-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.view-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.view-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-strong);
}
</style>
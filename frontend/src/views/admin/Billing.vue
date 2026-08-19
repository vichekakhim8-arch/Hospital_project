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
                    <div class="avatar sm">{{ ini(b.patient) }}</div>
                    <div class="name">{{ b.patient }}</div>
                  </div>
                </td>
                <td data-label="Date"><span class="muted">{{ b.date }}</span></td>
                <td data-label="Amount"><span class="strong">${{ b.amount.toLocaleString() }}</span></td>
                <td data-label="Method">{{ b.method }}</td>
                <td data-label="Status"><span class="badge" :class="statusClass(b.status)">{{ b.status }}</span></td>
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
            :avatar="ini(b.patient)"
            :title="b.patient"
            :id-tag="`Invoice #INV-${b.id}`"
            :status="b.status"
            :status-class="statusClass(b.status)"
          >
            <div class="entity-meta"><i class="bi bi-calendar3" aria-hidden="true"></i><span>{{ b.date }}</span></div>
            <div class="entity-meta"><i class="bi bi-credit-card" aria-hidden="true"></i><span>{{ b.method }}</span><strong>${{ b.amount.toLocaleString() }}</strong></div>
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
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Invoice' : 'New Invoice'">
      <form @submit.prevent="saveInvoice" novalidate>
        <div class="form-group">
          <label class="form-label" for="b-patient">Patient</label>
          <input id="b-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah Johnson" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="b-date">Date</label>
            <input id="b-date" class="form-control" v-model="form.date" placeholder="e.g. Aug 18" />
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
          <span class="view-value">{{ viewing.patient }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Date</span>
          <span class="view-value">{{ viewing.date }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Amount</span>
          <span class="view-value">${{ viewing.amount.toLocaleString() }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Method</span>
          <span class="view-value">{{ viewing.method }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Status</span>
          <span class="view-value"><span class="badge" :class="statusClass(viewing.status)">{{ viewing.status }}</span></span>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete invoice?"
      :message="`This will permanently delete invoice #INV-${deleteTarget?.id || ''} for ${deleteTarget?.patient || 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const statusOptions = ['Paid', 'Pending', 'Overdue']
const methodOptions = ['Card', 'Cash', 'Insurance']

const search = ref('')
const filterStatus = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 6
const view = ref('table')

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const bills = ref([
  { id: 1042, patient: 'Sarah Johnson', date: 'Aug 18', amount: 320, method: 'Card', status: 'Paid' },
  { id: 1043, patient: 'Michael Chen', date: 'Aug 18', amount: 1500, method: 'Insurance', status: 'Pending' },
  { id: 1044, patient: 'Emily Davis', date: 'Aug 17', amount: 85, method: 'Cash', status: 'Paid' },
  { id: 1045, patient: 'Robert Wilson', date: 'Aug 17', amount: 640, method: 'Card', status: 'Overdue' },
  { id: 1046, patient: 'David Brown', date: 'Aug 16', amount: 2200, method: 'Insurance', status: 'Pending' },
])

const form = ref(blankForm())

function blankForm() {
  return { patient: '', date: '', amount: null, method: methodOptions[0], status: 'Pending' }
}

function openForm(b) {
  editing.value = b ? b.id : null
  form.value = b ? { ...b } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient.trim()) errs.patient = 'Patient name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function saveInvoice() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = bills.value.findIndex((x) => x.id === editing.value)
      if (i > -1) bills.value[i] = { ...bills.value[i], ...form.value }
      toast.success('Invoice updated successfully')
    } else {
      const id = Math.max(1040, ...bills.value.map((x) => x.id)) + 1
      bills.value.unshift({ ...form.value, id })
      toast.success('Invoice created successfully')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

function openView(b) {
  viewing.value = b
  showView.value = true
}

function printInvoice(b) {
  toast.info(`Printing invoice #INV-${b.id}…`)
}

function openDelete(b) {
  deleteTarget.value = b
  showDelete.value = true
}

function confirmDelete() {
  bills.value = bills.value.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Invoice #INV-${deleteTarget.value.id} deleted`)
  showDelete.value = false
  deleteTarget.value = null
}

const handleExport = () => {
  toast.info('Billing export is being prepared…')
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
    const matchSearch = !q || String(b.id).includes(q) || b.patient.toLowerCase().includes(q) || b.method.toLowerCase().includes(q)
    const matchStatus = !filterStatus.value || b.status === filterStatus.value
    const matchDate = !dateFilter.value || toDateKey(b.date) === dateFilter.value
    return matchSearch && matchStatus && matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedBills = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const revenue = computed(() => bills.value.reduce((sum, b) => sum + b.amount, 0))
const collected = computed(() => bills.value.filter((b) => b.status === 'Paid').reduce((sum, b) => sum + b.amount, 0))
const outstanding = computed(() => bills.value.filter((b) => b.status !== 'Paid').reduce((sum, b) => sum + b.amount, 0))

const metricCards = computed(() => [
  { id: 'revenue-today', label: 'Revenue (Today)', value: `$${revenue.value.toLocaleString()}`, icon: 'bi bi-cash-stack', color: 'var(--primary)' },
  { id: 'collected', label: 'Collected', value: `$${collected.value.toLocaleString()}`, icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'outstanding', label: 'Outstanding', value: `$${outstanding.value.toLocaleString()}`, icon: 'bi bi-exclamation-circle', color: 'var(--warning)' },
])

const statusClass = (s) => (s === 'Paid' ? 'badge-success' : s === 'Pending' ? 'badge-warning' : 'badge-danger')

const ini = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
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

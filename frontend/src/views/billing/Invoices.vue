<template>
  <div class="page">
    <PageHeader title="Invoices" subtitle="Review invoices, payment statuses and pending collections.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          Create Invoice
        </button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <div class="toolbar">
        <SearchInput v-model="search" placeholder="Search patient or invoice…" label="Search invoices" />
        <select class="form-select" v-model="statusFilter" aria-label="Filter by status" @change="currentPage = 1">
          <option value="">All Status</option>
          <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
        </select>
        <DateFilter v-model="dateFilter" />
        <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
          <i class="bi bi-x-circle" aria-hidden="true"></i>
          Clear Filters
        </button>
        <ViewToggle v-model="listView" storage-key="invoices" />
      </div>

      <div class="card view-fade">
        <template v-if="listView === 'table'">
          <div class="table-wrap">
            <table class="data-table responsive">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Patient</th>
                  <th>Department</th>
                  <th>Date</th>
                  <th>Due</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th class="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="item in pagedInvoices" :key="item.id">
                  <td data-label="Invoice"><span class="muted">#INV-{{ item.id }}</span></td>
                  <td data-label="Patient">
                    <div class="cell-user">
                      <div class="avatar sm">{{ initials(item.patient) }}</div>
                      <div class="name">{{ item.patient }}</div>
                    </div>
                  </td>
                  <td data-label="Department">{{ item.department }}</td>
                  <td data-label="Date"><span class="muted">{{ formatDate(item.date) }}</span></td>
                  <td data-label="Due"><span class="muted">{{ item.due_date ? formatDate(item.due_date) : '—' }}</span></td>
                  <td data-label="Amount"><span class="strong">{{ formatCurrency(item.amount ?? item.total) }}</span></td>
                  <td data-label="Status"><span class="badge" :class="badgeClass(item.status)">{{ item.status }}</span></td>
                  <td data-label="Actions">
                    <div class="row-actions justify-end">
                      <IconButton icon="bi bi-eye" label="View invoice" @click="view(item)" />
                      <IconButton icon="bi bi-pencil" label="Edit invoice" @click="openForm(item)" />
                      <IconButton icon="bi bi-printer" label="Print invoice" @click="handlePrint(item)" />
                      <IconButton icon="bi bi-trash" label="Delete invoice" tone="danger" @click="openDelete(item)" />
                    </div>
                  </td>
                </tr>
                <tr v-if="!pagedInvoices.length"><td colspan="8"><EmptyState icon="bi bi-receipt" title="No invoices found" message="Try adjusting your search or filters." /></td></tr>
              </tbody>
            </table>
          </div>
        </template>

        <div v-else class="card-pad">
          <div class="list-grid">
            <DataCard
              v-for="item in pagedInvoices"
              :key="item.id"
              :avatar="initials(item.patient)"
              :title="item.patient"
              :subtitle="item.department"
              :id-tag="`Invoice #INV-${item.id}`"
              :status="item.status"
              :status-class="badgeClass(item.status)"
            >
              <div class="entity-meta"><i class="bi bi-calendar3" aria-hidden="true"></i><span>Issued</span><strong>{{ formatDate(item.date) }}</strong></div>
              <div class="entity-meta"><i class="bi bi-alarm" aria-hidden="true"></i><span>Due</span><strong>{{ item.due_date ? formatDate(item.due_date) : '—' }}</strong></div>
              <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>Amount</span><strong>{{ formatCurrency(item.amount ?? item.total) }}</strong></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-eye" label="View invoice" @click="view(item)" />
                  <IconButton icon="bi bi-pencil" label="Edit invoice" @click="openForm(item)" />
                  <IconButton icon="bi bi-printer" label="Print invoice" @click="handlePrint(item)" />
                  <IconButton icon="bi bi-trash" label="Delete invoice" tone="danger" @click="openDelete(item)" />
                </div>
              </template>
            </DataCard>
          </div>
          <EmptyState v-if="!pagedInvoices.length" icon="bi bi-receipt" title="No invoices found" message="Try adjusting your search or filters." />
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filteredInvoices.length }} invoices</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </div>
    </template>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Invoice' : 'Create Invoice'">
      <form novalidate @submit.prevent="save">
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="inv-patient">Patient</label>
            <input id="inv-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Sarah Johnson" />
            <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-dept">Department</label>
            <select id="inv-dept" class="form-control form-select" v-model="form.department">
              <option v-for="d in departments" :key="d" :value="d">{{ d }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-3">
          <div class="form-group">
            <label class="form-label" for="inv-amount">Amount</label>
            <input id="inv-amount" class="form-control" type="number" min="0" step="0.01" :class="{ 'is-invalid': errors.amount }" v-model.number="form.amount" />
            <div v-if="errors.amount" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.amount }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-status">Status</label>
            <select id="inv-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-date">Invoice date</label>
            <input id="inv-date" class="form-control" type="date" v-model="form.date" />
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Create Invoice' }}
        </button>
      </template>
    </AppModal>

    <!-- View modal -->
    <AppModal v-model="showView" :title="`Invoice #INV-${viewing?.id || ''}`">
      <div v-if="viewing" class="invoice-detail">
        <div class="rx-row"><span>Patient</span><strong>{{ viewing.patient }}</strong></div>
        <div class="rx-row"><span>Department</span><strong>{{ viewing.department }}</strong></div>
        <div class="rx-row"><span>Date</span><strong>{{ formatDate(viewing.date) }}</strong></div>
        <div class="rx-row"><span>Due</span><strong>{{ viewing.due_date ? formatDate(viewing.due_date) : '—' }}</strong></div>
        <div class="rx-row"><span>Amount</span><strong>{{ formatCurrency(viewing.amount ?? viewing.total) }}</strong></div>
        <div class="rx-row"><span>Status</span><span class="badge" :class="badgeClass(viewing.status)">{{ viewing.status }}</span></div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView = false">Close</button>
        <button type="button" class="btn btn-primary" @click="handlePrint(viewing)"><i class="bi bi-printer" aria-hidden="true"></i> Print</button>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete invoice?"
      :message="`This will permanently remove invoice #INV-${deleteTarget?.id || ''} for ${deleteTarget?.patient || 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
      :loading="saving"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { toDateKey, formatCurrency, formatDate, getInitials } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import { getInvoices, createInvoice, updateInvoice, deleteInvoice } from '../../services/billingService'

const toast = useToast()

const search = ref('')
const statusFilter = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const listView = ref('table')

const loading = ref(false)
const error = ref('')
const invoices = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    invoices.value = toList(await getInvoices())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const statuses = ['Paid', 'Pending', 'Overdue']
const departments = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'Radiology', 'Oncology', 'General', 'Laboratory']

const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const errors = ref({})
const form = ref(blankForm())

const showView = ref(false)
const viewing = ref(null)
const showDelete = ref(false)
const deleteTarget = ref(null)

function blankForm() {
  return { patient: '', department: departments[0], amount: null, status: 'Pending', date: todayISO() }
}

function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

function addDays(iso, days) {
  const d = new Date(iso + 'T00:00:00')
  if (isNaN(d.getTime())) return ''
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

const filteredInvoices = computed(() => {
  return invoices.value.filter((invoice) => {
    const q = search.value.trim().toLowerCase()
    const matchSearch = !q || invoice.patient?.toLowerCase().includes(q) || invoice.department?.toLowerCase().includes(q) || invoice.id.toString().includes(q)
    const matchStatus = !statusFilter.value || invoice.status === statusFilter.value
    const matchDate = !dateFilter.value || toDateKey(invoice.date) === dateFilter.value
    return matchSearch && matchStatus && matchDate
  })
})

const totalPages = computed(() => Math.max(1, Math.ceil(filteredInvoices.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filteredInvoices.value.length))
const pagedInvoices = computed(() => filteredInvoices.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const hasActiveFilters = computed(() => Boolean(search.value || statusFilter.value || dateFilter.value))
const resetFilters = () => {
  search.value = ''
  statusFilter.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const initials = (name) => getInitials(name || '?')

const badgeClass = (status) => {
  if (status === 'Paid') return 'badge-success'
  if (status === 'Pending') return 'badge-warning'
  return 'badge-danger'
}

function openForm(item) {
  editing.value = item ? item.id : null
  form.value = item
    ? { patient: item.patient, department: item.department, amount: Number(item.amount ?? item.total), status: item.status, date: toDateKey(item.date) || todayISO() }
    : blankForm()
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
    const payload = {
      patient: form.value.patient,
      department: form.value.department,
      amount: form.value.amount,
      status: form.value.status,
      date: form.value.date,
      due_date: addDays(form.value.date, 7),
    }
    if (editing.value) {
      await updateInvoice(editing.value, payload)
      toast.success('Invoice updated successfully')
    } else {
      await createInvoice(payload)
      toast.success('Invoice created')
    }
    showForm.value = false
    currentPage.value = 1
    await fetchAll()
  } catch (e) {
    errors.value = mapServerErrors(e)
  } finally {
    saving.value = false
  }
}

function view(item) {
  viewing.value = item
  showView.value = true
}

function handlePrint(item) {
  window.print()
}

function openDelete(item) {
  deleteTarget.value = item
  showDelete.value = true
}

async function confirmDelete() {
  if (saving.value) return
  saving.value = true
  try {
    await deleteInvoice(deleteTarget.value.id)
    toast.success(`Invoice #INV-${deleteTarget.value.id} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchAll()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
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

.rx-row { display: flex; justify-content: space-between; padding: 0.55rem 0; border-bottom: 1px solid var(--border); font-size: 13.5px; }
.rx-row:last-child { border-bottom: none; }
.rx-row span { color: var(--text-muted); }
</style>
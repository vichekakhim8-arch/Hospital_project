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

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search patient or invoice…" label="Search invoices" />
      <select class="form-select" v-model="statusFilter" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option v-for="s in statuses" :key="s" :value="s">{{ statusLabel(s) }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="listView" storage-key="invoices" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" text="Loading invoices…" />
      <template v-else-if="listView === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Invoice</th>
                <th>Patient</th>
                <th>Date</th>
                <th>Due</th>
                <th>Amount</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="item in invoices" :key="item.id">
                <td data-label="Invoice"><span class="muted">{{ invoiceLabel(item.invoice_number, item.id) }}</span></td>
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ initials(item.patient?.name) }}</div>
                    <div class="name">{{ item.patient?.name || '—' }}</div>
                  </div>
                </td>
                <td data-label="Date"><span class="muted">{{ formatDate(item.invoice_date) }}</span></td>
                <td data-label="Due"><span class="muted">{{ item.due_date ? formatDate(item.due_date) : '—' }}</span></td>
                <td data-label="Amount"><span class="strong">{{ formatCurrency(item.total) }}</span></td>
                <td data-label="Status"><span class="badge" :class="badgeClass(item.status)">{{ statusLabel(item.status) }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View invoice" @click="view(item)" />
                    <IconButton icon="bi bi-pencil" label="Edit invoice" @click="openForm(item)" />
                    <IconButton icon="bi bi-printer" label="Print invoice" @click="handlePrint(item)" />
                    <IconButton icon="bi bi-trash" label="Delete invoice" tone="danger" @click="openDelete(item)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!invoices.length"><td colspan="7"><EmptyState icon="bi bi-receipt" title="No invoices found" message="Try adjusting your search or filters." /></td></tr>
            </tbody>
          </table>
        </div>
      </template>

      <div v-else class="card-pad">
        <div class="list-grid">
          <DataCard
            v-for="item in invoices"
            :key="item.id"
            :avatar="initials(item.patient?.name)"
            :title="item.patient?.name || '—'"
            :subtitle="invoiceLabel(item.invoice_number, item.id)"
            :id-tag="`Invoice #${item.id}`"
            :status="statusLabel(item.status)"
            :status-class="badgeClass(item.status)"
          >
            <div class="entity-meta"><i class="bi bi-calendar3" aria-hidden="true"></i><span>Issued</span><strong>{{ formatDate(item.invoice_date) }}</strong></div>
            <div class="entity-meta"><i class="bi bi-alarm" aria-hidden="true"></i><span>Due</span><strong>{{ item.due_date ? formatDate(item.due_date) : '—' }}</strong></div>
            <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>Amount</span><strong>{{ formatCurrency(item.total) }}</strong></div>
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
        <EmptyState v-if="!invoices.length" icon="bi bi-receipt" title="No invoices found" message="Try adjusting your search or filters." />
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} invoices</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Invoice' : 'Create Invoice'">
      <form novalidate>
        <template v-if="!editing">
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
        </template>
        <template v-else>
          <div class="form-group">
            <label class="form-label" for="inv-status">Status</label>
            <select id="inv-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statuses" :key="s" :value="s">{{ statusLabel(s) }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="inv-due-edit">Due date</label>
            <input id="inv-due-edit" class="form-control" type="date" v-model="form.due_date" />
          </div>
        </template>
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
          {{ editing ? 'Save Changes' : 'Create Invoice' }}
        </button>
      </template>
    </AppModal>

    <AppModal v-model="showView" :title="`Invoice ${invoiceLabel(viewing?.invoice_number, viewing?.id)}`">
      <div v-if="viewing" class="invoice-detail">
        <div class="rx-row"><span>Patient</span><strong>{{ viewing.patient?.name || '—' }}</strong></div>
        <div class="rx-row"><span>Date</span><strong>{{ formatDate(viewing.invoice_date) }}</strong></div>
        <div class="rx-row"><span>Due</span><strong>{{ viewing.due_date ? formatDate(viewing.due_date) : '—' }}</strong></div>
        <div class="rx-row"><span>Subtotal</span><strong>{{ formatCurrency(viewing.subtotal) }}</strong></div>
        <div class="rx-row"><span>Discount</span><strong>{{ formatCurrency(viewing.discount) }}</strong></div>
        <div class="rx-row"><span>Tax</span><strong>{{ formatCurrency(viewing.tax) }}</strong></div>
        <div class="rx-row"><span>Total</span><strong class="strong">{{ formatCurrency(viewing.total) }}</strong></div>
        <div class="rx-row"><span>Paid</span><strong>{{ formatCurrency(viewing.amount_paid) }}</strong></div>
        <div class="rx-row"><span>Status</span><span class="badge" :class="badgeClass(viewing.status)">{{ statusLabel(viewing.status) }}</span></div>
        <div v-if="viewing.notes" class="rx-row"><span>Notes</span><strong>{{ viewing.notes }}</strong></div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView = false">Close</button>
        <button type="button" class="btn btn-primary" @click="handlePrint(viewing)"><i class="bi bi-printer" aria-hidden="true"></i> Print</button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete invoice?"
      :message="`This will permanently remove invoice ${invoiceLabel(deleteTarget?.invoice_number, deleteTarget?.id)} for ${deleteTarget?.patient?.name || 'this patient'}. This action cannot be undone.`"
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
import { formatCurrency, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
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

const search = ref('')
const statusFilter = ref('')
const currentPage = ref(1)
const listView = ref('table')
const loading = ref(false)

const invoices = computed(() => billingStore.invoices)
const total = computed(() => billingStore.pagination.total)
const totalPages = computed(() => billingStore.pagination.last_page || 1)
const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * billingStore.pagination.per_page + 1))
const end = computed(() => Math.min(currentPage.value * billingStore.pagination.per_page, total.value))

const statuses = ['draft', 'issued', 'partially_paid', 'paid', 'cancelled']

const load = async () => {
  loading.value = true
  try {
    await billingStore.fetchInvoices({
      page: currentPage.value,
      search: search.value || undefined,
      status: statusFilter.value || undefined,
      per_page: 10,
    })
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

watch(search, () => {
  currentPage.value = 1
  load()
})

watch(currentPage, () => load())

const patients = computed(() => patientStore.list)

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
  const today = new Date().toISOString().slice(0, 10)
  return { patient_id: '', subtotal: null, discount: 0, tax_percent: 0, invoice_date: today, due_date: '', notes: '', status: 'issued' }
}

function openForm(item) {
  editing.value = item ? item.id : null
  form.value = item
    ? { status: item.status, due_date: item.due_date ? item.due_date.slice(0, 10) : '', notes: item.notes || '' }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!editing.value) {
    if (!form.value.patient_id) errs.patient_id = 'Select a patient'
    if (!form.value.subtotal || form.value.subtotal <= 0) errs.subtotal = 'Enter a valid subtotal'
  }
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    if (editing.value) {
      await billingStore.editInvoice(editing.value, {
        status: form.value.status,
        due_date: form.value.due_date || undefined,
        notes: form.value.notes || undefined,
      })
      toast.success('Invoice updated successfully')
    } else {
      await billingStore.addInvoice({
        patient_id: form.value.patient_id,
        subtotal: Number(form.value.subtotal),
        discount: Number(form.value.discount || 0),
        tax_percent: Number(form.value.tax_percent || 0),
        invoice_date: form.value.invoice_date,
        due_date: form.value.due_date || undefined,
        notes: form.value.notes || undefined,
      })
      toast.success('Invoice created successfully')
    }
    showForm.value = false
    currentPage.value = 1
    await load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function view(item) {
  viewing.value = item
  showView.value = true
}

function handlePrint(item) {
  toast.info(`Printing invoice ${invoiceLabel(item?.invoice_number, item?.id)}…`)
}

function openDelete(item) {
  deleteTarget.value = item
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await billingStore.removeInvoice(deleteTarget.value.id)
    toast.success(`Invoice deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

const hasActiveFilters = computed(() => Boolean(search.value || statusFilter.value))

const resetFilters = () => {
  search.value = ''
  statusFilter.value = ''
  currentPage.value = 1
}

const invoiceLabel = (number, id) => number || `#INV-${id}`
const statusLabel = (s) =>
  ({ draft: 'Draft', issued: 'Issued', partially_paid: 'Partially Paid', paid: 'Paid', cancelled: 'Cancelled' }[s] || s || '—')
const badgeClass = (status) =>
  ({ paid: 'badge-success', issued: 'badge-warning', partially_paid: 'badge-info', draft: 'badge-muted', cancelled: 'badge-danger' }[status] || 'badge-muted')

const initials = (name) => (name || 'NA').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'NA'

onMounted(async () => {
  load()
  try {
    await patientStore.fetchPatients({ per_page: 50 })
  } catch (error) {
    toast.error(error.message)
  }
})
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
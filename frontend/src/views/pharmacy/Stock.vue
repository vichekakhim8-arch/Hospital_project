<template>
  <div class="page">
    <PageHeader title="Stock Movement" subtitle="Purchases, sales and manual adjustments in real time.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-box-arrow-in-down" aria-hidden="true"></i> Add Stock</button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-stock-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search medicine or creator…" label="Search stock entries" @update:model-value="onFilterChange" />
      <select class="form-select" v-model="typeFilter" aria-label="Filter by type" @change="onFilterChange">
        <option value="">All types</option>
        <option value="in">In</option>
        <option value="out">Out</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <LoadingState v-if="store.loading" text="Loading stock movements…" />

      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Date</th><th>Medicine</th><th>Type</th><th class="text-right">Qty</th><th class="text-right">Unit price</th><th>Notes</th><th>Created by</th></tr></thead>
            <tbody>
              <tr v-for="e in store.stock" :key="e.id">
                <td data-label="Date"><span class="muted">{{ formatDateTime(e.transaction_date) }}</span></td>
                <td data-label="Medicine"><span class="strong">{{ e.medicine?.name || '—' }}</span></td>
                <td data-label="Type"><span class="badge" :class="typeBadge(e.type)"><i :class="typeIcon(e.type)" aria-hidden="true"></i> {{ e.type }}</span></td>
                <td data-label="Qty" class="text-right"><span :class="e.type === 'in' ? 'pos' : 'neg'">{{ e.type === 'in' ? '+' : '-' }}{{ e.quantity }}</span></td>
                <td data-label="Unit price" class="text-right">{{ formatCurrency(e.unit_price) }}</td>
                <td data-label="Notes"><span class="muted">{{ e.notes || '—' }}</span></td>
                <td data-label="Created by"><span class="muted">{{ e.creator?.name || '—' }}</span></td>
              </tr>
              <tr v-if="!store.stock.length"><td colspan="7"><EmptyState icon="bi bi-box-seam" title="No stock movements found" message="Try adjusting your search or filters." /></td></tr>
            </tbody>
          </table>
        </div>

        <div class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ store.pagination.total }} entries</span>
          <AppPagination :current-page="store.pagination.current_page" :total-pages="store.pagination.last_page" @change="changePage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showForm" title="Add stock">
      <form novalidate>
        <div class="form-group">
          <label class="form-label" for="stock-med">Medicine</label>
          <select id="stock-med" class="form-control form-select" :class="{ 'is-invalid': errors.medicine_id }" v-model="form.medicine_id">
            <option v-for="m in store.medicines" :key="m.id" :value="m.id">{{ m.name }} ({{ m.stock_quantity }} {{ m.unit }})</option>
          </select>
          <div v-if="errors.medicine_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.medicine_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="stock-qty">Quantity</label>
            <input id="stock-qty" class="form-control" type="number" min="1" :class="{ 'is-invalid': errors.quantity }" v-model.number="form.quantity" />
            <div v-if="errors.quantity" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.quantity }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="stock-price">Unit price</label>
            <input id="stock-price" class="form-control" type="number" min="0" step="0.01" v-model.number="form.unit_price" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="stock-notes">Notes</label>
          <textarea id="stock-notes" class="form-control" rows="2" v-model="form.notes" placeholder="e.g. PO-204"></textarea>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { usePharmacyStore } from '../../stores/pharmacyStore'
import { formatCurrency, formatDateTime } from '../../utils/formatters'

const toast = useToast()
const store = usePharmacyStore()

const search = ref('')
const typeFilter = ref('')
const showForm = ref(false)
const saving = ref(false)
const errors = ref({})
const form = ref(blank())

const dashboard = computed(() => store.dashboard || {})

const inCount = computed(() => store.stock.filter((e) => e.type === 'in').length)
const outCount = computed(() => store.stock.filter((e) => e.type === 'out').length)

const metricCards = computed(() => [
  { id: 'in', label: 'Stock in', value: inCount.value, icon: 'bi bi-arrow-down-left', color: 'var(--success)' },
  { id: 'out', label: 'Stock out', value: outCount.value, icon: 'bi bi-arrow-up-right', color: 'var(--primary)' },
  { id: 'entries', label: 'Entries', value: store.pagination.total, icon: 'bi bi-box-seam', color: 'var(--purple)' },
  { id: 'stock-value', label: 'Stock value', value: formatCurrency(dashboard.value.stock_value), icon: 'bi bi-cash-stack', color: 'var(--warning)' },
])

const start = computed(() => (store.pagination.total ? (store.pagination.current_page - 1) * store.pagination.per_page + 1 : 0))
const end = computed(() => Math.min(store.pagination.current_page * store.pagination.per_page, store.pagination.total))
const hasActiveFilters = computed(() => Boolean(search.value || typeFilter.value))

const typeBadge = (t) => ({ in: 'badge-success', out: 'badge-info' }[t] || 'badge-muted')
const typeIcon = (t) => ({ in: 'bi bi-box-arrow-in-down', out: 'bi bi-cart-check' }[t] || 'bi bi-sliders')

function blank() {
  return { medicine_id: store.medicines[0]?.id || null, quantity: 1, unit_price: 0, notes: '' }
}

function openForm() {
  form.value = blank()
  errors.value = {}
  showForm.value = true
}

function onFilterChange() {
  fetchList(1)
}

function changePage(page) {
  fetchList(page)
}

async function fetchList(page = 1) {
  try {
    await store.fetchStock({
      search: search.value || undefined,
      type: typeFilter.value || undefined,
      page,
    })
  } catch (error) {
    toast.error(error.message)
  }
}

async function save() {
  if (saving.value) return
  errors.value = {}
  if (!form.value.medicine_id) errors.value.medicine_id = 'Select a medicine'
  if (!form.value.quantity || form.value.quantity <= 0) errors.value.quantity = 'Enter a valid quantity'
  if (Object.keys(errors.value).length) return
  saving.value = true
  try {
    await store.addStock({
      medicine_id: form.value.medicine_id,
      quantity: form.value.quantity,
      unit_price: form.value.unit_price || undefined,
      notes: form.value.notes || undefined,
    })
    toast.success('Stock added successfully')
    showForm.value = false
    await Promise.all([fetchList(1), store.fetchDashboard()])
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function resetFilters() {
  search.value = ''
  typeFilter.value = ''
  fetchList(1)
}

onMounted(async () => {
  try {
    await Promise.all([fetchList(1), store.fetchMedicines({ per_page: 100 }), store.fetchDashboard()])
  } catch (error) {
    toast.error(error.message)
  }
})
</script>

<style scoped>
.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
.pos { color: var(--success); font-weight: 700; }
.neg { color: var(--danger); font-weight: 700; }
</style>
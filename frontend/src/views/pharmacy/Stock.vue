<template>
  <div class="page">
    <PageHeader title="Stock Movement" subtitle="Purchases, sales and manual adjustments in real time.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="openAdjust()"><i class="bi bi-sliders" aria-hidden="true"></i> Manual adjust</button>
        <button class="btn btn-primary" type="button" @click="openPurchase()"><i class="bi bi-box-arrow-in-down" aria-hidden="true"></i> Record purchase</button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-stock-card-order" />

      <div class="toolbar">
        <SearchInput v-model="search" placeholder="Search medicine or reference…" label="Search stock entries" />
        <select class="form-select" v-model="typeFilter" aria-label="Filter by type" @change="currentPage = 1">
          <option value="">All types</option>
          <option value="purchase">Purchase</option>
          <option value="sale">Sale</option>
          <option value="adjust">Adjustment</option>
        </select>
        <DateFilter v-model="dateFilter" />
        <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
          <i class="bi bi-x-circle" aria-hidden="true"></i>
          Clear Filters
        </button>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Date</th><th>Medicine</th><th>Type</th><th class="text-right">Qty</th><th class="text-right">Balance</th><th>Reference</th></tr></thead>
            <tbody>
              <tr v-for="e in paged" :key="e.id">
                <td data-label="Date"><span class="muted">{{ formatDate(e.date) }}</span></td>
                <td data-label="Medicine"><span class="strong">{{ e.medicine }}</span></td>
                <td data-label="Type"><span class="badge" :class="typeBadge(e.type)"><i :class="typeIcon(e.type)" aria-hidden="true"></i> {{ e.type }}</span></td>
                <td data-label="Qty" class="text-right"><span :class="toNumber(e.qty) >= 0 ? 'pos' : 'neg'">{{ toNumber(e.qty) >= 0 ? '+' : '' }}{{ toNumber(e.qty) }}</span></td>
                <td data-label="Balance" class="text-right">{{ e.balance }}</td>
                <td data-label="Reference"><span class="muted">{{ e.ref || e.reference || '—' }}</span></td>
              </tr>
              <tr v-if="!paged.length"><td colspan="6"><EmptyState icon="bi bi-box-seam" title="No stock movements found" message="Try adjusting your search or filters." /></td></tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} entries</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </div>
    </template>

    <AppModal v-model="showForm" :title="formType === 'purchase' ? 'Record purchase' : 'Manual adjustment'">
      <form novalidate>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="form-group">
          <label class="form-label" for="stock-med">Medicine</label>
          <select id="stock-med" class="form-control form-select" :class="{ 'is-invalid': errors.medicine_id }" v-model="form.medicine_id">
            <option v-for="m in medicines" :key="m.id" :value="m.id">{{ m.name }} ({{ toNumber(m.stock) }} {{ m.unit }})</option>
          </select>
          <div v-if="errors.medicine_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.medicine_id }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="stock-qty">Quantity {{ formType === 'adjust' ? '(can be negative)' : '' }}</label>
          <input id="stock-qty" class="form-control" type="number" :class="{ 'is-invalid': errors.quantity }" v-model.number="form.quantity" />
          <div v-if="errors.quantity" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.quantity }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="stock-ref">Reference</label>
          <input id="stock-ref" class="form-control" v-model="form.note" :placeholder="formType === 'purchase' ? 'PO-000' : 'ADJ-00'" />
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
import AppPagination from '../../components/common/AppPagination.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getStock, getMedicines, adjustStock } from '../../services/pharmacyService'
import { toNumber, toDateKey, formatDate } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'

const toast = useToast()

const search = ref('')
const typeFilter = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const showForm = ref(false)
const formType = ref('purchase')
const saving = ref(false)
const errors = ref({})
const form = ref({ medicine_id: null, quantity: 0, note: '' })

const loading = ref(false)
const error = ref('')
const stockEntries = ref([])
const medicines = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    stockEntries.value = toList(await getStock())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  loadMedicines()
}

async function loadMedicines() {
  try {
    medicines.value = toList(await getMedicines())
  } catch {
    medicines.value = []
  }
}

onMounted(fetchAll)

const purchases = computed(() => stockEntries.value.filter((e) => e.type === 'purchase').length)
const salesCount = computed(() => stockEntries.value.filter((e) => e.type === 'sale').length)
const adjusts = computed(() => stockEntries.value.filter((e) => e.type === 'adjust' || e.type === 'adjustment').length)

const metricCards = computed(() => [
  { id: 'purchases', label: 'Purchases', value: purchases.value, icon: 'bi bi-arrow-down-left', color: 'var(--success)' },
  { id: 'sales-out', label: 'Sales out', value: salesCount.value, icon: 'bi bi-arrow-up-right', color: 'var(--primary)' },
  { id: 'adjustments', label: 'Adjustments', value: adjusts.value, icon: 'bi bi-sliders', color: 'var(--warning)' },
  { id: 'entries', label: 'Entries', value: stockEntries.value.length, icon: 'bi bi-box-seam', color: 'var(--teal)' },
])

const filtered = computed(() =>
  stockEntries.value
    .filter(
      (e) =>
        (!search.value || `${e.medicine} ${e.ref || ''} ${e.reference || ''}`.toLowerCase().includes(search.value.toLowerCase())) &&
        (!typeFilter.value || e.type === typeFilter.value) &&
        (!dateFilter.value || toDateKey(e.date) === dateFilter.value)
    )
    .slice()
    .sort((a, b) => Number(b.id) - Number(a.id))
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const paged = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const hasActiveFilters = computed(() => Boolean(search.value || typeFilter.value || dateFilter.value))
const resetFilters = () => {
  search.value = ''
  typeFilter.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const typeBadge = (t) => ({ purchase: 'badge-success', sale: 'badge-info', adjust: 'badge-warning', adjustment: 'badge-warning' }[t] || 'badge-muted')
const typeIcon = (t) => ({ purchase: 'bi bi-box-arrow-in-down', sale: 'bi bi-cart-check', adjust: 'bi bi-sliders', adjustment: 'bi bi-sliders' }[t])

function openPurchase() { formType.value = 'purchase'; form.value = { medicine_id: medicines.value[0]?.id ?? null, quantity: 0, note: '' }; errors.value = {}; showForm.value = true }
function openAdjust() { formType.value = 'adjust'; form.value = { medicine_id: medicines.value[0]?.id ?? null, quantity: 0, note: '' }; errors.value = {}; showForm.value = true }

async function save() {
  if (saving.value) return
  errors.value = {}
  if (!form.value.medicine_id) errors.value.medicine_id = 'Select a medicine'
  if (form.value.quantity === null || form.value.quantity === undefined || form.value.quantity === '') errors.value.quantity = 'Enter a quantity'
  if (Object.keys(errors.value).length) return
  saving.value = true
  try {
    await adjustStock(form.value.medicine_id, {
      type: formType.value,
      quantity: form.value.quantity,
      note: form.value.note || '',
    })
    toast.success(formType.value === 'adjust' ? 'Stock adjustment saved' : 'Purchase recorded successfully')
    showForm.value = false
    await fetchAll()
  } catch (e) {
    if (e.status === 422 && e.errors) errors.value = mapServerErrors(e.errors)
    else errors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}
</script>

<style scoped>
.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
.pos { color: var(--success); font-weight: 700; }
.neg { color: var(--danger); font-weight: 700; }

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
</style>
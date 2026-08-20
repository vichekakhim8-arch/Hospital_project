<template>
  <div class="page">
    <PageHeader title="Pharmacy" subtitle="Inventory, dispensing and point of sale.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="openForm()">
          <i class="bi bi-plus-circle" aria-hidden="true"></i>
          Add Medicine
        </button>
        <button class="btn btn-primary" type="button" @click="openSale()">
          <i class="bi bi-cart-check" aria-hidden="true"></i>
          New Sale
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-pharmacy-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search medicines…" label="Search medicines" />
      <select class="form-select" v-model="filter" aria-label="Filter by stock level" @change="currentPage = 1">
        <option value="">All Stock Levels</option>
        <option value="low">Low Stock</option>
        <option value="ok">In Stock</option>
      </select>
      <select class="form-select" v-model="filterCategory" aria-label="Filter by category" @change="currentPage = 1">
        <option value="">All Categories</option>
        <option v-for="c in categories" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="pharmacy-inventory" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />
      <template v-else-if="meds.length">
        <template v-if="view === 'table'">
          <div class="table-wrap">
            <table class="data-table responsive">
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>Stock</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th class="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="m in pagedMeds" :key="m.id">
                  <td data-label="Medicine">
                    <div class="cell-user">
                      <div class="avatar sm" style="background: var(--success)"><i class="bi bi-capsule" aria-hidden="true"></i></div>
                      <div class="name">{{ m.name }}</div>
                    </div>
                  </td>
                  <td data-label="Category"><span class="muted">{{ catName(m) }}</span></td>
                  <td data-label="Stock">{{ stockOf(m) }} {{ unitOf(m) }}</td>
                  <td data-label="Price"><span class="strong">{{ formatCurrency(toNumber(m.price)) }}</span></td>
                  <td data-label="Status"><StatusBadge :status="isLowStock(m) ? 'low' : 'in stock'" /></td>
                  <td data-label="Action">
                    <div class="row-actions justify-end">
                      <IconButton icon="bi bi-cart-plus" label="Dispense medicine" @click="openSale(m)" />
                      <IconButton icon="bi bi-pencil" label="Edit medicine" @click="openForm(m)" />
                      <IconButton icon="bi bi-trash" label="Delete medicine" tone="danger" @click="openDelete(m)" />
                    </div>
                  </td>
                </tr>
                <tr v-if="pagedMeds.length === 0">
                  <td colspan="6">
                    <EmptyState icon="bi bi-capsule" title="No medicines found" message="Try adjusting your search or filters.">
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
              v-for="m in pagedMeds"
              :key="m.id"
              avatar-icon="bi bi-capsule"
              avatar-color="var(--success)"
              :title="m.name"
              :subtitle="catName(m)"
              :id-tag="`SKU #${m.id}`"
              :status="isLowStock(m) ? 'low' : 'in stock'"
            >
              <div class="entity-meta"><i class="bi bi-box-seam" aria-hidden="true"></i><span>Stock</span><strong>{{ stockOf(m) }} {{ unitOf(m) }}</strong></div>
              <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>Price</span><strong>{{ formatCurrency(toNumber(m.price)) }}</strong></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-cart-plus" label="Dispense medicine" @click="openSale(m)" />
                  <IconButton icon="bi bi-pencil" label="Edit medicine" @click="openForm(m)" />
                  <IconButton icon="bi bi-trash" label="Delete medicine" tone="danger" @click="openDelete(m)" />
                </div>
              </template>
            </DataCard>
          </div>
          <EmptyState v-if="pagedMeds.length === 0" icon="bi bi-capsule" title="No medicines found" message="Try adjusting your search or filters.">
            <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>

        <!-- Pagination -->
        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} medicines</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </template>

      <EmptyState v-else icon="bi bi-capsule" title="No medicines yet" message="Add your first medicine to start managing inventory.">
        <button class="btn btn-outline btn-sm" type="button" @click="openForm()">Add Medicine</button>
      </EmptyState>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Medicine' : 'Add Medicine'">
      <form @submit.prevent="saveMedicine" novalidate>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="form-group">
          <label class="form-label" for="m-name">Medicine name</label>
          <input id="m-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Amoxicillin 500mg" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="m-cat">Category</label>
            <select id="m-cat" class="form-control form-select" :class="{ 'is-invalid': errors.category_id }" v-model="form.category_id">
              <option value="">No category</option>
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
            <div v-if="errors.category_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.category_id }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="m-unit">Unit</label>
            <select id="m-unit" class="form-control form-select" v-model="form.unit">
              <option>box</option>
              <option>unit</option>
              <option>bottle</option>
              <option>pack</option>
            </select>
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="m-stock">Stock level</label>
            <input id="m-stock" class="form-control" type="number" min="0" v-model.number="form.stock" />
          </div>
          <div class="form-group">
            <label class="form-label" for="m-price">Price ($)</label>
            <input id="m-price" class="form-control" type="number" min="0" step="0.01" v-model.number="form.price" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="m-reorder">Reorder level</label>
          <input id="m-reorder" class="form-control" type="number" min="0" v-model.number="form.reorder_level" />
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveMedicine" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Medicine' }}
        </button>
      </template>
    </AppModal>

    <!-- Sale / dispense modal -->
    <AppModal v-model="showSale" :title="`Dispense ${saleTarget?.name || 'medicine'}`">
      <div v-if="saleError" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ saleError }}</div>
      <div class="form-group">
        <label class="form-label" for="s-name">Medicine</label>
        <select id="s-name" class="form-control form-select" v-model="saleForm.id">
          <option v-for="m in meds" :key="m.id" :value="m.id">{{ m.name }} — {{ stockOf(m) }} {{ unitOf(m) }} in stock</option>
        </select>
      </div>
      <div class="form-group">
        <label class="form-label" for="s-qty">Quantity</label>
        <input id="s-qty" class="form-control" type="number" min="1" v-model.number="saleForm.qty" />
        <div v-if="saleError" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ saleError }}</div>
      </div>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showSale = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="confirmSale" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-cart-check" aria-hidden="true"></i>
          Complete Sale
        </button>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete medicine?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this medicine'} from the inventory. This action cannot be undone.`"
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
import StatusBadge from '../../components/common/StatusBadge.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import { getMedicines, getCategories, getSales, createMedicine, updateMedicine, deleteMedicine, createSale } from '../../services/pharmacyService'
import { mapServerErrors } from '../../utils/validators.js'
import { formatCurrency, toNumber } from '../../utils/formatters.js'

const toast = useToast()

const search = ref('')
const filter = ref('')
const filterCategory = ref('')
const currentPage = ref(1)
const perPage = 8
const view = ref('table')

const loading = ref(false)
const error = ref('')
const saving = ref(false)
const showForm = ref(false)
const showSale = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const saleTarget = ref(null)
const deleteTarget = ref(null)
const errors = ref({})
const saleError = ref('')

const meds = ref([])
const categories = ref([])
const sales = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    meds.value = toList(await getMedicines())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  loadCategories()
  loadSales()
}

async function loadCategories() {
  try {
    categories.value = toList(await getCategories())
  } catch {
    categories.value = []
  }
}

async function loadSales() {
  try {
    sales.value = toList(await getSales())
  } catch {
    sales.value = []
  }
}

onMounted(fetchAll)

const form = ref(blankForm())

function blankForm() {
  return { name: '', category_id: null, unit: 'box', stock: 0, price: 0, reorder_level: 0 }
}

function categoryIdOf(m) {
  if (m.category_id !== undefined && m.category_id !== null) return m.category_id
  if (typeof m.category === 'object' && m.category && m.category.id !== undefined) return m.category.id
  return null
}

function openForm(m) {
  editing.value = m ? m.id : null
  form.value = m
    ? {
        name: m.name || '',
        category_id: categoryIdOf(m),
        unit: m.unit || 'box',
        stock: toNumber(m.stock),
        price: toNumber(m.price),
        reorder_level: toNumber(m.reorder_level ?? m.min_stock),
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name || !form.value.name.trim()) errs.name = 'Medicine name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveMedicine() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    const payload = {
      name: form.value.name,
      category_id: form.value.category_id || null,
      unit: form.value.unit,
      stock: form.value.stock ?? 0,
      price: form.value.price ?? 0,
      reorder_level: form.value.reorder_level ?? 0,
    }
    if (editing.value) {
      await updateMedicine(editing.value, payload)
      toast.success('Medicine updated successfully')
    } else {
      await createMedicine(payload)
      toast.success('Medicine added to inventory')
    }
    showForm.value = false
    await fetchAll()
  } catch (e) {
    if (e.status === 422 && e.errors) errors.value = mapServerErrors(e.errors)
    else errors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}

const saleForm = ref({ id: null, qty: 1 })

function openSale(m) {
  saleTarget.value = m || null
  saleForm.value = { id: m ? m.id : meds.value[0]?.id ?? null, qty: 1 }
  saleError.value = ''
  showSale.value = true
}

async function confirmSale() {
  const med = meds.value.find((x) => x.id === saleForm.value.id)
  if (!med) return
  if (!saleForm.value.qty || saleForm.value.qty < 1) {
    saleError.value = 'Quantity must be at least 1'
    return
  }
  if (saleForm.value.qty > stockOf(med)) {
    saleError.value = `Only ${stockOf(med)} ${unitOf(med)} in stock`
    return
  }
  if (saving.value) return
  saving.value = true
  saleError.value = ''
  try {
    await createSale({ medicine_id: saleForm.value.id, quantity: saleForm.value.qty })
    toast.success(`Dispensed ${saleForm.value.qty} × ${med.name}`)
    showSale.value = false
    await fetchAll()
  } catch (e) {
    saleError.value = e.message
  } finally {
    saving.value = false
  }
}

function openDelete(m) {
  deleteTarget.value = m
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  if (saving.value) return
  saving.value = true
  try {
    await deleteMedicine(deleteTarget.value.id)
    toast.success(`Medicine ${deleteTarget.value.name} removed from inventory`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchAll()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const resetFilters = () => {
  search.value = ''
  filter.value = ''
  filterCategory.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filter.value || filterCategory.value))

const stockOf = (m) => toNumber(m.stock)
const unitOf = (m) => (m.unit ? m.unit : '')

const catName = (m) => {
  if (typeof m.category === 'object' && m.category && m.category.name) return m.category.name
  if (m.category) return m.category
  const cat = categories.value.find((c) => String(c.id) === String(m.category_id))
  return cat ? cat.name : '–'
}

const isLowStock = (m) => {
  const threshold = toNumber(m.reorder_level ?? m.min_stock) || 0
  return stockOf(m) <= threshold
}

const filtered = computed(() =>
  meds.value.filter((m) => {
    const q = search.value.toLowerCase()
    const matchSearch = !q || (m.name && m.name.toLowerCase().includes(q)) || catName(m).toLowerCase().includes(q)
    const matchFilter = !filter.value || (filter.value === 'low' ? isLowStock(m) : !isLowStock(m))
    const matchCategory = !filterCategory.value || String(m.category_id) === filterCategory.value
    return matchSearch && matchFilter && matchCategory
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedMeds = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const inStockCount = computed(() => meds.value.filter((m) => !isLowStock(m)).length)
const lowStockCount = computed(() => meds.value.filter((m) => isLowStock(m)).length)
const salesTotal = computed(() =>
  sales.value.reduce((sum, s) => sum + (toNumber(s.total) || toNumber(s.amount) || 0), 0)
)

const metricCards = computed(() => [
  { id: 'medicines', label: 'Medicines', value: meds.value.length, icon: 'bi bi-capsule', color: 'var(--primary)' },
  { id: 'in-stock', label: 'In Stock', value: inStockCount.value, icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'low-stock', label: 'Low Stock', value: lowStockCount.value, icon: 'bi bi-exclamation-triangle', color: 'var(--danger)' },
  { id: 'sales', label: 'Sales Total', value: sales.value.length ? formatCurrency(salesTotal.value) : '–', icon: 'bi bi-cash-coin', color: 'var(--teal)' },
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
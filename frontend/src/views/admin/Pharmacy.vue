<template>
  <div class="page">
    <PageHeader title="Pharmacy" subtitle="Manage medicines, stock levels and inventory.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-capsule-plus" aria-hidden="true"></i>
          Add Medicine
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-pharmacy-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name or manufacturer…" label="Search medicines" />
      <select class="form-select" v-model="filterCategory" aria-label="Filter by category" @change="onFilterChange">
        <option value="">All Categories</option>
        <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="onFilterChange">
        <option value="">All Status</option>
        <option v-for="s in statusOptions" :key="s" :value="s">{{ statusLabel(s) }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="pharmacy" />
    </div>

    <!-- Table -->
    <div v-if="view === 'table'" class="card view-fade">
      <LoadingState v-if="pharmacyStore.loading" text="Loading medicines…" :rows="4" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Medicine</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Price</th>
              <th>Expiry</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="m in pharmacyStore.medicines" :key="m.id">
              <td data-label="Medicine">
                <div class="cell-user">
                  <div class="avatar sm"><i class="bi bi-capsule-pill" aria-hidden="true"></i></div>
                  <div>
                    <div class="name">{{ m.name }}</div>
                    <div class="meta">{{ m.generic_name || `#${m.id}` }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Category">{{ m.category?.name || '—' }}</td>
              <td data-label="Stock">
                <span class="stock-chip" :class="stockClass(m)">{{ m.stock_quantity ?? 0 }}</span>
              </td>
              <td data-label="Price"><span class="strong">{{ formatCurrency(m.price) }}</span></td>
              <td data-label="Expiry"><span class="muted">{{ m.expiry_date ? formatDate(m.expiry_date) : '—' }}</span></td>
              <td data-label="Status"><StatusBadge :status="statusLabel(m.status)" /></td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-box-arrow-in-up" label="Add stock" @click="openStock(m)" />
                  <IconButton icon="bi bi-pencil" label="Edit medicine" @click="openForm(m)" />
                  <IconButton icon="bi bi-trash" label="Delete medicine" tone="danger" @click="openDelete(m)" />
                </div>
              </td>
            </tr>
            <tr v-if="pharmacyStore.medicines.length === 0">
              <td colspan="7">
                <EmptyState icon="bi bi-capsule" title="No medicines found" message="Try adjusting your search or filters.">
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
      <LoadingState v-if="pharmacyStore.loading" text="Loading medicines…" :rows="4" />
      <template v-else>
        <DataCard
          v-for="m in pharmacyStore.medicines"
          :key="m.id"
          :avatar-icon="'bi bi-capsule-pill'"
          :title="m.name"
          :subtitle="m.category?.name || '—'"
          :id-tag="`#${m.id}`"
          :status="statusLabel(m.status)"
        >
          <div class="entity-meta"><i class="bi bi-box-seam" aria-hidden="true"></i><span>Stock</span><strong>{{ m.stock_quantity ?? 0 }}</strong></div>
          <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>Price</span><strong>{{ formatCurrency(m.price) }}</strong></div>
          <div class="entity-meta"><i class="bi bi-calendar-x" aria-hidden="true"></i><span>Expiry</span><strong>{{ m.expiry_date ? formatDate(m.expiry_date) : '—' }}</strong></div>
          <template #actions>
            <div class="row-actions">
              <IconButton icon="bi bi-box-arrow-in-up" label="Add stock" @click="openStock(m)" />
              <IconButton icon="bi bi-pencil" label="Edit medicine" @click="openForm(m)" />
              <IconButton icon="bi bi-trash" label="Delete medicine" tone="danger" @click="openDelete(m)" />
            </div>
          </template>
        </DataCard>
        <EmptyState v-if="pharmacyStore.medicines.length === 0" icon="bi bi-capsule" title="No medicines found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </template>
    </div>

    <!-- Pagination -->
    <div v-if="pharmacyStore.pagination.last_page > 1" class="card card-pad flex items-center table-footer">
      <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ pharmacyStore.pagination.total }} medicines</span>
      <AppPagination :current-page="pharmacyStore.pagination.current_page" :total-pages="pharmacyStore.pagination.last_page" @change="goPage" />
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Medicine' : 'Add Medicine'">
      <form @submit.prevent="saveMedicine" novalidate>
        <div class="form-group">
          <label class="form-label" for="m-name">Medicine name</label>
          <input id="m-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Amoxicillin 500mg" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="m-generic">Generic name</label>
            <input id="m-generic" class="form-control" v-model="form.generic_name" />
          </div>
          <div class="form-group">
            <label class="form-label" for="m-category">Category</label>
            <select id="m-category" class="form-control form-select" v-model="form.category_id">
              <option value="">Uncategorized</option>
              <option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
        </div>
        <div class="grid grid-3">
          <div class="form-group">
            <label class="form-label" for="m-price">Price ($)</label>
            <input id="m-price" class="form-control" type="number" min="0" step="0.01" v-model.number="form.price" />
          </div>
          <div class="form-group">
            <label class="form-label" for="m-cost">Cost ($)</label>
            <input id="m-cost" class="form-control" type="number" min="0" step="0.01" v-model.number="form.cost" />
          </div>
          <div class="form-group">
            <label class="form-label" for="m-stock">Stock quantity</label>
            <input id="m-stock" class="form-control" type="number" min="0" v-model.number="form.stock_quantity" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="m-reorder">Reorder level</label>
            <input id="m-reorder" class="form-control" type="number" min="0" v-model.number="form.reorder_level" />
          </div>
          <div class="form-group">
            <label class="form-label" for="m-expiry">Expiry date</label>
            <input id="m-expiry" class="form-control" type="date" v-model="form.expiry_date" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="m-dosage">Dosage</label>
            <input id="m-dosage" class="form-control" v-model="form.dosage" placeholder="e.g. 500mg / 3x daily" />
          </div>
          <div class="form-group">
            <label class="form-label" for="m-status">Status</label>
            <select id="m-status" class="form-control form-select" v-model="form.status">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="m-manufacturer">Manufacturer</label>
          <input id="m-manufacturer" class="form-control" v-model="form.manufacturer" />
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

    <!-- Add stock modal -->
    <AppModal v-model="showStock" :title="`Add stock — ${stockTarget?.name || ''}`">
      <div class="form-group">
        <label class="form-label" for="m-stock-qty">Quantity to add</label>
        <input id="m-stock-qty" class="form-control" type="number" min="1" v-model.number="stockQty" />
      </div>
      <div class="form-group">
        <label class="form-label" for="m-stock-note">Note</label>
        <textarea id="m-stock-note" class="form-control" rows="2" v-model="stockNote" placeholder="e.g. Received from supplier"></textarea>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showStock = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="confirmStock" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-box-arrow-in-up" aria-hidden="true"></i>
          Add Stock
        </button>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete medicine?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this medicine'} from inventory. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { usePharmacyStore } from '../../stores/pharmacyStore'
import { formatCurrency, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'

const toast = useToast()
const pharmacyStore = usePharmacyStore()

const statusOptions = ['active', 'inactive']

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const view = ref('table')
const search = ref('')
const filterCategory = ref('')
const filterStatus = ref('')
const currentPage = ref(1)
const PER_PAGE = 20

const categories = ref([])

const saving = ref(false)
const showForm = ref(false)
const showStock = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const stockTarget = ref(null)
const stockQty = ref(1)
const stockNote = ref('')
const deleteTarget = ref(null)
const errors = ref({})

const form = ref(blankForm())

function blankForm() {
  return {
    name: '', generic_name: '', category_id: '', price: null, cost: null, stock_quantity: 0,
    reorder_level: 5, expiry_date: '', dosage: '', manufacturer: '', status: 'active',
  }
}

function openForm(m) {
  editing.value = m ? m.id : null
  form.value = m
    ? {
        name: m.name || '',
        generic_name: m.generic_name || '',
        category_id: m.category_id || m.category?.id || '',
        price: m.price,
        cost: m.cost,
        stock_quantity: m.stock_quantity ?? 0,
        reorder_level: m.reorder_level ?? 5,
        expiry_date: m.expiry_date ? m.expiry_date.slice(0, 10) : '',
        dosage: m.dosage || '',
        manufacturer: m.manufacturer || '',
        status: m.status || 'active',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Medicine name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveMedicine() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      generic_name: form.value.generic_name,
      category_id: form.value.category_id || null,
      price: form.value.price,
      cost: form.value.cost,
      stock_quantity: form.value.stock_quantity,
      reorder_level: form.value.reorder_level,
      expiry_date: form.value.expiry_date,
      dosage: form.value.dosage,
      manufacturer: form.value.manufacturer,
      status: form.value.status,
    }
    if (editing.value) {
      await pharmacyStore.editMedicine(editing.value, payload)
      toast.success('Medicine updated successfully')
    } else {
      await pharmacyStore.addMedicine(payload)
      toast.success('Medicine added successfully')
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

function openStock(m) {
  stockTarget.value = m
  stockQty.value = 1
  stockNote.value = ''
  showStock.value = true
}

async function confirmStock() {
  if (saving.value) return
  if (!stockQty.value || stockQty.value <= 0) return
  saving.value = true
  try {
    await pharmacyStore.addStock({ medicine_id: stockTarget.value.id, quantity: stockQty.value, note: stockNote.value })
    toast.success('Stock added successfully')
    showStock.value = false
    stockTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openDelete(m) {
  deleteTarget.value = m
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await pharmacyStore.removeMedicine(deleteTarget.value.id)
    toast.success(`${deleteTarget.value.name} removed from inventory`)
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
}

const handleExport = () => {
  toast.info('Inventory export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterCategory.value = ''
  filterStatus.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterCategory.value || filterStatus.value))

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await pharmacyStore.fetchMedicines({
      search: search.value,
      category_id: filterCategory.value,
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

const loadCategories = async () => {
  try {
    await pharmacyStore.fetchCategories({ per_page: 100 })
    categories.value = pharmacyStore.categories
  } catch (error) {
    toast.error(error.message)
  }
}

const stockClass = (m) => {
  const qty = m.stock_quantity ?? 0
  const reorder = m.reorder_level ?? 0
  if (qty <= 0) return 'out'
  if (qty <= reorder) return 'low'
  return 'ok'
}

onMounted(async () => {
  loadCategories()
  load()
})

const start = computed(() => (pharmacyStore.pagination.total === 0 ? 0 : (pharmacyStore.pagination.current_page - 1) * pharmacyStore.pagination.per_page + 1))
const end = computed(() => Math.min(pharmacyStore.pagination.current_page * pharmacyStore.pagination.per_page, pharmacyStore.pagination.total))

const totalStock = computed(() => pharmacyStore.medicines.reduce((sum, m) => sum + (m.stock_quantity || 0), 0))
const lowStock = computed(() => pharmacyStore.medicines.filter((m) => (m.stock_quantity ?? 0) <= (m.reorder_level ?? 0)).length)

const metricCards = computed(() => [
  { id: 'medicines', label: 'Medicines', value: pharmacyStore.pagination.total, icon: 'bi bi-capsule-pill', color: 'var(--primary)' },
  { id: 'units-in-stock', label: 'Units in Stock', value: totalStock.value, icon: 'bi bi-box-seam', color: 'var(--success)' },
  { id: 'low-stock', label: 'Low Stock', value: lowStock.value, icon: 'bi bi-exclamation-triangle', color: 'var(--warning)' },
])
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.stock-chip {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  padding: 2px 9px;
  border-radius: 50px;
  font-size: 12.5px;
  font-weight: 700;
}

.stock-chip.ok {
  color: var(--success-dark);
  background: var(--success-soft);
}

.stock-chip.low {
  color: var(--warning-dark);
  background: var(--warning-soft);
}

.stock-chip.out {
  color: var(--danger-dark);
  background: var(--danger-soft);
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
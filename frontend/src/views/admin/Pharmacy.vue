<template>
  <div class="page">
    <PageHeader title="Pharmacy" subtitle="Inventory, dispensing and point of sale.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="openForm()">
          <i class="bi bi-plus-circle" aria-hidden="true"></i>
          Add Stock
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
        <option value="">All</option>
        <option value="low">Low Stock</option>
        <option value="ok">In Stock</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="pharmacy-inventory" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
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
                <td data-label="Category"><span class="muted">{{ m.cat }}</span></td>
                <td data-label="Stock">{{ m.stock }} {{ m.unit }}</td>
                <td data-label="Price"><span class="strong">${{ m.price.toFixed(2) }}</span></td>
                <td data-label="Status"><StatusBadge :status="m.stock < 30 ? 'Low' : 'In Stock'" /></td>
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
            :subtitle="m.cat"
            :id-tag="`SKU #${m.id}`"
            :status="m.stock < 30 ? 'Low' : 'In Stock'"
          >
            <div class="entity-meta"><i class="bi bi-box-seam" aria-hidden="true"></i><span>Stock</span><strong>{{ m.stock }} {{ m.unit }}</strong></div>
            <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>Price</span><strong>${{ m.price.toFixed(2) }}</strong></div>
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
            <label class="form-label" for="m-cat">Category</label>
            <input id="m-cat" class="form-control" v-model="form.cat" placeholder="e.g. Antibiotic" />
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
      <div class="form-group">
        <label class="form-label" for="s-name">Medicine</label>
        <select id="s-name" class="form-control form-select" v-model="saleForm.id">
          <option v-for="m in meds" :key="m.id" :value="m.id">{{ m.name }} — {{ m.stock }} {{ m.unit }} in stock</option>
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
import StatusBadge from '../../components/common/StatusBadge.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'

const toast = useToast()

const search = ref('')
const filter = ref('')
const currentPage = ref(1)
const perPage = 6
const view = ref('table')

const saving = ref(false)
const showForm = ref(false)
const showSale = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const saleTarget = ref(null)
const deleteTarget = ref(null)
const errors = ref({})
const saleError = ref('')

const meds = ref([
  { id: 1, name: 'Amoxicillin 500mg', cat: 'Antibiotic', stock: 120, unit: 'box', price: 12.5 },
  { id: 2, name: 'Paracetamol 1g', cat: 'Analgesic', stock: 18, unit: 'box', price: 6.0 },
  { id: 3, name: 'Ibuprofen 400mg', cat: 'Anti-inflammatory', stock: 75, unit: 'box', price: 8.2 },
  { id: 4, name: 'Metformin 850mg', cat: 'Antidiabetic', stock: 22, unit: 'box', price: 9.9 },
  { id: 5, name: 'Salbutamol Inhaler', cat: 'Respiratory', stock: 140, unit: 'unit', price: 14.0 },
])

const form = ref(blankForm())

function blankForm() {
  return { name: '', cat: '', unit: 'box', stock: 0, price: 0 }
}

function openForm(m) {
  editing.value = m ? m.id : null
  form.value = m ? { ...m } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Medicine name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function saveMedicine() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = meds.value.findIndex((x) => x.id === editing.value)
      if (i > -1) meds.value[i] = { ...meds.value[i], ...form.value }
      toast.success('Medicine updated successfully')
    } else {
      const id = Math.max(0, ...meds.value.map((x) => x.id)) + 1
      meds.value.unshift({ ...form.value, id })
      toast.success('Medicine added to inventory')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

const saleForm = ref({ id: null, qty: 1 })

function openSale(m) {
  saleTarget.value = m || null
  saleForm.value = { id: m ? m.id : meds.value[0]?.id ?? null, qty: 1 }
  saleError.value = ''
  showSale.value = true
}

function confirmSale() {
  const med = meds.value.find((x) => x.id === saleForm.value.id)
  if (!med) return
  if (!saleForm.value.qty || saleForm.value.qty < 1) {
    saleError.value = 'Quantity must be at least 1'
    return
  }
  if (saleForm.value.qty > med.stock) {
    saleError.value = `Only ${med.stock} ${med.unit}(s) in stock`
    return
  }
  if (saving.value) return
  saving.value = true
  setTimeout(() => {
    med.stock -= saleForm.value.qty
    saving.value = false
    showSale.value = false
    toast.success(`Dispensed ${saleForm.value.qty} × ${med.name}`)
  }, 400)
}

function openDelete(m) {
  deleteTarget.value = m
  showDelete.value = true
}

function confirmDelete() {
  meds.value = meds.value.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Medicine ${deleteTarget.value.name} removed from inventory`)
  showDelete.value = false
  deleteTarget.value = null
}

const resetFilters = () => {
  search.value = ''
  filter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filter.value))

const filtered = computed(() =>
  meds.value.filter((m) => {
    const q = search.value.toLowerCase()
    const matchSearch = !q || m.name.toLowerCase().includes(q) || m.cat.toLowerCase().includes(q)
    const matchFilter = !filter.value || (filter.value === 'low' ? m.stock < 30 : m.stock >= 30)
    return matchSearch && matchFilter
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedMeds = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const inStockCount = computed(() => meds.value.filter((m) => m.stock >= 30).length)
const lowStockCount = computed(() => meds.value.filter((m) => m.stock < 30).length)

const metricCards = computed(() => [
  { id: 'medicines', label: 'Medicines', value: meds.value.length, icon: 'bi bi-capsule', color: 'var(--primary)' },
  { id: 'in-stock', label: 'In Stock', value: inStockCount.value, icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'low-stock', label: 'Low Stock', value: lowStockCount.value, icon: 'bi bi-exclamation-triangle', color: 'var(--danger)' },
  { id: 'today-sales', label: 'Today Sales', value: '$8,240', icon: 'bi bi-cash-coin', color: 'var(--purple)' },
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
</style>

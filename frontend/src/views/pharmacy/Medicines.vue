<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Medicines</h1>
        <p class="page-subtitle">Manage your medicine catalog and stock levels.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-plus-circle" aria-hidden="true"></i> Add Medicine</button>
      </div>
    </div>

    <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-medicines-card-order" />

    <div class="toolbar">
      <div class="search-bar"><i class="bi bi-search" aria-hidden="true"></i><input class="form-control" v-model="search" placeholder="Search medicines..." aria-label="Search medicines" /></div>
      <select class="form-select" v-model="catFilter" aria-label="Filter by category"><option value="">All categories</option><option v-for="c in pharmacy.categories" :key="c.id" :value="c.id">{{ c.name }}</option></select>
      <select class="form-select" v-model="statusFilter" aria-label="Filter by status"><option value="">Any status</option><option value="low">Low stock</option><option value="ok">In stock</option></select>
      <DateFilter v-model="dateFilter" @update:model-value="currentPage = 1" />
      <ViewToggle v-model="view" storage-key="medicines" />
    </div>

    <div class="card view-fade">
      <template v-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Medicine</th><th>Category</th><th class="text-right">Stock</th><th class="text-right">Price</th><th>Expiry</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
            <tbody>
              <tr v-for="m in pagedMedicines" :key="m.id">
                <td data-label="Medicine"><div class="cell-user"><div class="avatar sm" :style="{background:catMeta(m.categoryId).color}"><i class="bi" :class="catMeta(m.categoryId).icon" aria-hidden="true"></i></div><div class="name">{{ m.name }}</div></div></td>
                <td data-label="Category"><span class="muted">{{ catName(m.categoryId) }}</span></td>
                <td data-label="Stock" class="text-right">{{ m.stock }} {{ m.unit }}</td>
                <td data-label="Price" class="text-right strong">{{ currency(m.price) }}</td>
                <td data-label="Expiry"><span class="muted">{{ m.expiry }}</span></td>
                <td data-label="Status"><span class="badge" :class="m.stock <= m.min ? 'badge-danger' : 'badge-success'">{{ m.stock <= m.min ? 'Low' : 'In Stock' }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-pencil" label="Edit medicine" @click="openForm(m)" />
                    <IconButton icon="bi bi-trash" label="Delete medicine" tone="danger" @click="remove(m)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!pagedMedicines.length"><td colspan="7"><div class="empty-state"><i class="bi bi-capsule" aria-hidden="true"></i><p>No medicines match your filters</p></div></td></tr>
            </tbody>
          </table>
        </div>
      </template>
      <div v-else class="card-pad">
        <div class="list-grid">
          <DataCard
            v-for="m in pagedMedicines"
            :key="m.id"
            :avatar-icon="catMeta(m.categoryId).icon"
            :avatar-color="catMeta(m.categoryId).color"
            :title="m.name"
            :subtitle="catName(m.categoryId)"
            :id-tag="`SKU #${m.id}`"
            :status="m.stock <= m.min ? 'Low' : 'In Stock'"
          >
            <div class="entity-meta"><i class="bi bi-box-seam" aria-hidden="true"></i><span>Stock</span><strong>{{ m.stock }} {{ m.unit }}</strong></div>
            <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>Price</span><strong>{{ currency(m.price) }}</strong></div>
            <div class="entity-meta"><i class="bi bi-calendar-x" aria-hidden="true"></i><span>Expiry</span><strong>{{ m.expiry }}</strong></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-pencil" label="Edit medicine" @click="openForm(m)" />
                <IconButton icon="bi bi-trash" label="Delete medicine" tone="danger" @click="remove(m)" />
              </div>
            </template>
          </DataCard>
        </div>
        <div v-if="!pagedMedicines.length" class="empty-state"><i class="bi bi-capsule" aria-hidden="true"></i><p>No medicines match your filters</p></div>
      </div>

      <div class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} medicines</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit medicine' : 'Add medicine'">
      <form novalidate>
        <div class="form-group"><label class="form-label" for="med-name">Name</label><input id="med-name" class="form-control" v-model="form.name" placeholder="e.g. Amoxicillin 500mg" /></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label" for="med-cat">Category</label><select id="med-cat" class="form-control form-select" v-model="form.categoryId"><option v-for="c in pharmacy.categories" :key="c.id" :value="c.id">{{ c.name }}</option></select></div>
          <div class="form-group"><label class="form-label" for="med-supp">Supplier</label><select id="med-supp" class="form-control form-select" v-model="form.supplierId"><option v-for="s in pharmacy.suppliers" :key="s.id" :value="s.id">{{ s.name }}</option></select></div>
        </div>
        <div class="grid grid-3">
          <div class="form-group"><label class="form-label" for="med-stock">Stock</label><input id="med-stock" class="form-control" type="number" min="0" v-model.number="form.stock" /></div>
          <div class="form-group"><label class="form-label" for="med-min">Min level</label><input id="med-min" class="form-control" type="number" min="0" v-model.number="form.min" /></div>
          <div class="form-group"><label class="form-label" for="med-unit">Unit</label><input id="med-unit" class="form-control" v-model="form.unit" /></div>
        </div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label" for="med-price">Price</label><input id="med-price" class="form-control" type="number" min="0" step="0.01" v-model.number="form.price" /></div>
          <div class="form-group"><label class="form-label" for="med-cost">Cost</label><input id="med-cost" class="form-control" type="number" min="0" step="0.01" v-model.number="form.cost" /></div>
        </div>
        <div class="form-group"><label class="form-label" for="med-expiry">Expiry date</label><input id="med-expiry" class="form-control" type="date" v-model="form.expiry" /></div>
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

    <ConfirmDialog
      v-model="showDelete"
      title="Delete medicine?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this medicine'} from the catalog. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import IconButton from '../../components/common/IconButton.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import { toDateKey } from '../../utils/formatters.js'
import { pharmacy, currency, catName, catMeta, lowStockCount, totalValue } from './data.js'

const toast = useToast()

const view = ref('table')

const search = ref('')
const catFilter = ref('')
const statusFilter = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 8
const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const form = ref(blankForm())

const inStock = computed(() => pharmacy.medicines.filter((m) => m.stock > m.min).length)
const low = lowStockCount()

const metricCards = computed(() => [
  { id: 'total', label: 'Total', value: pharmacy.medicines.length, icon: 'bi bi-capsule', color: 'var(--primary)' },
  { id: 'healthy', label: 'Healthy', value: inStock.value, icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'low-stock', label: 'Low stock', value: low, icon: 'bi bi-exclamation-triangle', color: 'var(--danger)' },
  { id: 'stock-value', label: 'Stock value', value: currency(totalValue()), icon: 'bi bi-cash-stack', color: 'var(--purple)' },
])
const filtered = computed(() =>
  pharmacy.medicines.filter(
    (m) =>
      (!search.value || m.name.toLowerCase().includes(search.value.toLowerCase())) &&
      (!catFilter.value || m.categoryId === Number(catFilter.value)) &&
      (!statusFilter.value || (statusFilter.value === 'low' ? m.stock <= m.min : m.stock > m.min)) &&
      (!dateFilter.value || toDateKey(m.expiry) === dateFilter.value)
  )
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedMedicines = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

function blankForm() {
  return { name: '', categoryId: pharmacy.categories[0]?.id || 1, supplierId: pharmacy.suppliers[0]?.id || 1, stock: 0, min: 20, unit: 'box', price: 0, cost: 0, expiry: '' }
}
function openForm(m) {
  editing.value = m ? m.id : null
  form.value = m ? { ...m } : blankForm()
  showForm.value = true
}
function save() {
  if (saving.value) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = pharmacy.medicines.findIndex((x) => x.id === editing.value)
      if (i > -1) pharmacy.medicines[i] = { ...pharmacy.medicines[i], ...form.value }
      toast.success('Medicine updated successfully')
    } else {
      const id = Math.max(0, ...pharmacy.medicines.map((x) => x.id)) + 1
      pharmacy.medicines.push({ id, ...form.value })
      toast.success('Medicine added successfully')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}
function remove(m) {
  deleteTarget.value = m
  showDelete.value = true
}
function confirmDelete() {
  pharmacy.medicines = pharmacy.medicines.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Medicine ${deleteTarget.value.name} deleted`)
  showDelete.value = false
  deleteTarget.value = null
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
</style>

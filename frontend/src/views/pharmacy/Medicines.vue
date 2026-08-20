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
      <SearchInput v-model="search" placeholder="Search medicines…" label="Search medicines" @update:model-value="onFilterChange" />
      <select class="form-select" v-model="catFilter" aria-label="Filter by category" @change="onFilterChange">
        <option value="">All categories</option>
        <option v-for="c in store.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
      </select>
      <select class="form-select" v-model="statusFilter" aria-label="Filter by status" @change="onFilterChange">
        <option value="">Any status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      <ViewToggle v-model="view" storage-key="medicines" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="store.loading" text="Loading medicines…" />

      <template v-else>
        <template v-if="view === 'table'">
          <div class="table-wrap">
            <table class="data-table responsive">
              <thead><tr><th>Medicine</th><th>Category</th><th class="text-right">Price</th><th class="text-right">Stock</th><th class="text-right">Reorder</th><th>Expiry</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
              <tbody>
                <tr v-for="m in store.medicines" :key="m.id">
                  <td data-label="Medicine"><div class="cell-user"><div class="avatar sm" style="background: var(--primary)"><i class="bi bi-capsule" aria-hidden="true"></i></div><div class="name">{{ m.name }}<div class="sub">{{ m.generic_name || m.brand }}</div></div></div></td>
                  <td data-label="Category"><span class="muted">{{ m.category?.name || '—' }}</span></td>
                  <td data-label="Price" class="text-right strong">{{ formatCurrency(m.price) }}</td>
                  <td data-label="Stock" class="text-right"><span :class="isLow(m) ? 'low-stock' : ''">{{ m.stock_quantity }} {{ m.unit }}</span></td>
                  <td data-label="Reorder" class="text-right">{{ m.reorder_level }}</td>
                  <td data-label="Expiry"><span class="muted">{{ formatDate(m.expiry_date) }}</span></td>
                  <td data-label="Status"><StatusBadge :status="m.status === 'active' ? 'Active' : 'Inactive'" /></td>
                  <td data-label="Actions">
                    <div class="row-actions justify-end">
                      <IconButton icon="bi bi-pencil" label="Edit medicine" @click="openForm(m)" />
                      <IconButton icon="bi bi-trash" label="Delete medicine" tone="danger" @click="remove(m)" />
                    </div>
                  </td>
                </tr>
                <tr v-if="!store.medicines.length"><td colspan="8"><EmptyState icon="bi bi-capsule" title="No medicines found" message="Try adjusting your search or filters." /></td></tr>
              </tbody>
            </table>
          </div>
        </template>

        <div v-else class="card-pad">
          <div class="list-grid">
            <DataCard
              v-for="m in store.medicines"
              :key="m.id"
              avatar-icon="bi-capsule"
              avatar-color="var(--primary)"
              :title="m.name"
              :subtitle="m.category?.name || '—'"
              :id-tag="`SKU #${m.id}`"
              :status="m.status === 'active' ? 'Active' : 'Inactive'"
            >
              <div class="entity-meta"><i class="bi bi-box-seam" aria-hidden="true"></i><span>Stock</span><strong :class="isLow(m) ? 'low-stock' : ''">{{ m.stock_quantity }} {{ m.unit }}</strong></div>
              <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>Price</span><strong>{{ formatCurrency(m.price) }}</strong></div>
              <div class="entity-meta"><i class="bi bi-calendar-x" aria-hidden="true"></i><span>Expiry</span><strong>{{ formatDate(m.expiry_date) }}</strong></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-pencil" label="Edit medicine" @click="openForm(m)" />
                  <IconButton icon="bi bi-trash" label="Delete medicine" tone="danger" @click="remove(m)" />
                </div>
              </template>
            </DataCard>
          </div>
          <EmptyState v-if="!store.medicines.length" icon="bi bi-capsule" title="No medicines found" message="Try adjusting your search or filters." />
        </div>

        <div class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ store.pagination.total }} medicines</span>
          <AppPagination :current-page="store.pagination.current_page" :total-pages="store.pagination.last_page" @change="changePage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit medicine' : 'Add medicine'" size="lg">
      <form novalidate>
        <div class="form-group"><label class="form-label" for="med-name">Name</label><input id="med-name" class="form-control" v-model="form.name" placeholder="e.g. Amoxicillin 500mg" /></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label" for="med-generic">Generic name</label><input id="med-generic" class="form-control" v-model="form.generic_name" /></div>
          <div class="form-group"><label class="form-label" for="med-brand">Brand</label><input id="med-brand" class="form-control" v-model="form.brand" /></div>
        </div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label" for="med-cat">Category</label><select id="med-cat" class="form-control form-select" v-model="form.category_id"><option v-for="c in store.categories" :key="c.id" :value="c.id">{{ c.name }}</option></select></div>
          <div class="form-group"><label class="form-label" for="med-supp">Supplier</label><select id="med-supp" class="form-control form-select" v-model="form.supplier_id"><option v-for="s in store.suppliers" :key="s.id" :value="s.id">{{ s.name }}</option></select></div>
        </div>
        <div class="grid grid-3">
          <div class="form-group"><label class="form-label" for="med-dosage">Dosage</label><input id="med-dosage" class="form-control" v-model="form.dosage" placeholder="e.g. 500mg" /></div>
          <div class="form-group"><label class="form-label" for="med-unit">Unit</label><input id="med-unit" class="form-control" v-model="form.unit" placeholder="box" /></div>
          <div class="form-group"><label class="form-label" for="med-price">Price</label><input id="med-price" class="form-control" type="number" min="0" step="0.01" v-model.number="form.price" /></div>
        </div>
        <div class="grid grid-3">
          <div class="form-group"><label class="form-label" for="med-stock">Stock quantity</label><input id="med-stock" class="form-control" type="number" min="0" v-model.number="form.stock_quantity" /></div>
          <div class="form-group"><label class="form-label" for="med-reorder">Reorder level</label><input id="med-reorder" class="form-control" type="number" min="0" v-model.number="form.reorder_level" /></div>
          <div class="form-group"><label class="form-label" for="med-status">Status</label><select id="med-status" class="form-control form-select" v-model="form.status"><option value="active">Active</option><option value="inactive">Inactive</option></select></div>
        </div>
        <div class="form-group"><label class="form-label" for="med-expiry">Expiry date</label><input id="med-expiry" class="form-control" type="date" v-model="form.expiry_date" /></div>
        <div class="form-group"><label class="form-label" for="med-desc">Description</label><textarea id="med-desc" class="form-control" rows="2" v-model="form.description"></textarea></div>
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
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import IconButton from '../../components/common/IconButton.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import { usePharmacyStore } from '../../stores/pharmacyStore'
import { formatCurrency, formatDate } from '../../utils/formatters'

const toast = useToast()
const store = usePharmacyStore()

const view = ref('table')

const search = ref('')
const catFilter = ref('')
const statusFilter = ref('')
const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const deleting = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const form = ref(blankForm())

const dashboard = computed(() => store.dashboard || {})

const metricCards = computed(() => [
  { id: 'total', label: 'Total medicines', value: store.pagination.total, icon: 'bi bi-capsule', color: 'var(--primary)' },
  { id: 'low-stock', label: 'Low stock', value: dashboard.value.low_stock_items ?? 0, icon: 'bi bi-exclamation-triangle', color: 'var(--danger)' },
  { id: 'stock-value', label: 'Stock value', value: formatCurrency(dashboard.value.stock_value), icon: 'bi bi-cash-stack', color: 'var(--purple)' },
  { id: 'total-revenue', label: 'Total revenue', value: formatCurrency(dashboard.value.total_revenue), icon: 'bi bi-graph-up-arrow', color: 'var(--success)' },
])

const start = computed(() => (store.pagination.total ? (store.pagination.current_page - 1) * store.pagination.per_page + 1 : 0))
const end = computed(() => Math.min(store.pagination.current_page * store.pagination.per_page, store.pagination.total))

const isLow = (m) => Number(m.stock_quantity) <= Number(m.reorder_level)

function blankForm() {
  return { name: '', generic_name: '', brand: '', category_id: store.categories[0]?.id || null, supplier_id: store.suppliers[0]?.id || null, dosage: '', unit: 'box', price: 0, stock_quantity: 0, reorder_level: 10, expiry_date: '', description: '', status: 'active' }
}

function openForm(m) {
  editing.value = m ? m.id : null
  form.value = m ? { ...m } : blankForm()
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
    await store.fetchMedicines({
      search: search.value,
      category_id: catFilter.value || undefined,
      status: statusFilter.value || undefined,
      page,
    })
  } catch (error) {
    toast.error(error.message)
  }
}

async function save() {
  if (saving.value) return
  saving.value = true
  try {
    if (editing.value) {
      await store.editMedicine(editing.value, form.value)
      toast.success('Medicine updated successfully')
    } else {
      await store.addMedicine(form.value)
      toast.success('Medicine added successfully')
    }
    showForm.value = false
    await fetchList(store.pagination.current_page)
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function remove(m) {
  deleteTarget.value = m
  showDelete.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await store.removeMedicine(deleteTarget.value.id)
    toast.success(`Medicine ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchList(store.pagination.current_page)
  } catch (error) {
    toast.error(error.message)
  } finally {
    deleting.value = false
  }
}

onMounted(async () => {
  try {
    await Promise.all([
      store.fetchMedicines({ page: 1 }),
      store.fetchCategories({ per_page: 100 }),
      store.fetchSuppliers({ per_page: 100 }),
      store.fetchDashboard(),
    ])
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
.low-stock {
  color: var(--danger);
  font-weight: 700;
}
</style>
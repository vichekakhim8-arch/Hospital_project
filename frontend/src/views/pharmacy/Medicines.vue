<template>
  <div class="page">
    <PageHeader :title="t('pharmacy.medicines.title')" :subtitle="t('pharmacy.medicines.subtitle')">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-plus-circle" aria-hidden="true"></i> {{ t('pharmacy.medicines.addMedicine') }}</button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <DraggableStatGrid :cards="metricCards" storage-key="pharmacy-medicines-card-order" />

      <div class="toolbar">
        <div class="search-bar"><i class="bi bi-search" aria-hidden="true"></i><input class="form-control" v-model="search" :placeholder="t('pharmacy.medicines.searchPlaceholder')" :aria-label="t('pharmacy.medicines.searchAria')" /></div>
        <select class="form-select" v-model="catFilter" :aria-label="t('pharmacy.medicines.filterCategoryAria')"><option value="">{{ t('pharmacy.medicines.allCategories') }}</option><option v-for="c in categories" :key="c.id" :value="String(c.id)">{{ c.name }}</option></select>
        <select class="form-select" v-model="statusFilter" :aria-label="t('pharmacy.medicines.filterStatusAria')"><option value="">{{ t('pharmacy.medicines.anyStatus') }}</option><option value="low">{{ t('pharmacy.medicines.lowStock') }}</option><option value="ok">{{ t('pharmacy.medicines.inStock') }}</option></select>
        <DateFilter v-model="dateFilter" @update:model-value="currentPage = 1" />
        <ViewToggle v-model="view" storage-key="medicines" />
      </div>

      <div class="card view-fade">
        <template v-if="view === 'table'">
          <div class="table-wrap">
            <table class="data-table responsive">
              <thead><tr><th>{{ t('pharmacy.medicines.medicine') }}</th><th>{{ t('pharmacy.medicines.category') }}</th><th class="text-right">{{ t('pharmacy.medicines.stock') }}</th><th class="text-right">{{ t('pharmacy.medicines.price') }}</th><th>{{ t('pharmacy.medicines.expiry') }}</th><th>{{ t('pharmacy.medicines.status') }}</th><th class="text-right">{{ t('pharmacy.medicines.actions') }}</th></tr></thead>
              <tbody>
                <tr v-for="m in pagedMedicines" :key="m.id">
                  <td :data-label="t('pharmacy.medicines.medicine')"><div class="cell-user"><div class="avatar sm" :style="{background:catMetaOf(m).color}"><i class="bi" :class="catMetaOf(m).icon" aria-hidden="true"></i></div><div class="name">{{ m.name }}</div></div></td>
                  <td :data-label="t('pharmacy.medicines.category')"><span class="muted">{{ catNameOf(m) }}</span></td>
                  <td :data-label="t('pharmacy.medicines.stock')" class="text-right">{{ stockOf(m) }} {{ m.unit }}</td>
                  <td :data-label="t('pharmacy.medicines.price')" class="text-right strong">{{ currency(m.price) }}</td>
                  <td :data-label="t('pharmacy.medicines.expiry')"><span class="muted">{{ m.expiry || '—' }}</span></td>
                  <td :data-label="t('pharmacy.medicines.status')"><StatusBadge :status="isLow(m) ? 'low-stock' : 'in stock'" /></td>
                  <td :data-label="t('pharmacy.medicines.actions')">
                    <div class="row-actions justify-end">
                      <IconButton icon="bi bi-pencil" :label="t('pharmacy.medicines.editMedicine')" @click="openForm(m)" />
                      <IconButton icon="bi bi-trash" :label="t('pharmacy.medicines.deleteMedicine')" tone="danger" @click="remove(m)" />
                    </div>
                  </td>
                </tr>
                <tr v-if="!pagedMedicines.length"><td colspan="7"><EmptyState icon="bi bi-capsule" :title="t('pharmacy.medicines.noMatch')" message="Try adjusting your search or filters." /></td></tr>
              </tbody>
            </table>
          </div>
        </template>
        <div v-else class="card-pad">
          <div class="list-grid">
            <DataCard
              v-for="m in pagedMedicines"
              :key="m.id"
              :avatar-icon="catMetaOf(m).icon"
              :avatar-color="catMetaOf(m).color"
              :title="m.name"
              :subtitle="catNameOf(m)"
              :id-tag="`${t('pharmacy.medicines.sku')} #${m.id}`"
              :status="isLow(m) ? 'low-stock' : 'in stock'"
            >
              <div class="entity-meta"><i class="bi bi-box-seam" aria-hidden="true"></i><span>{{ t('pharmacy.medicines.stock') }}</span><strong>{{ stockOf(m) }} {{ m.unit }}</strong></div>
              <div class="entity-meta"><i class="bi bi-cash-coin" aria-hidden="true"></i><span>{{ t('pharmacy.medicines.price') }}</span><strong>{{ currency(m.price) }}</strong></div>
              <div class="entity-meta"><i class="bi bi-calendar-x" aria-hidden="true"></i><span>{{ t('pharmacy.medicines.expiry') }}</span><strong>{{ m.expiry || '—' }}</strong></div>
              <template #actions>
                <div class="row-actions">
                  <IconButton icon="bi bi-pencil" :label="t('pharmacy.medicines.editMedicine')" @click="openForm(m)" />
                  <IconButton icon="bi bi-trash" :label="t('pharmacy.medicines.deleteMedicine')" tone="danger" @click="remove(m)" />
                </div>
              </template>
            </DataCard>
          </div>
          <EmptyState v-if="!pagedMedicines.length" icon="bi bi-capsule" :title="t('pharmacy.medicines.noMatch')" message="Try adjusting your search or filters." />
        </div>

        <div class="card-pad flex items-center table-footer">
          <span class="pagination-info">{{ t('pharmacy.medicines.showing', { start, end, total: filtered.length }) }}</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
        </div>
      </div>
    </template>

    <AppModal v-model="showForm" :title="editing ? t('pharmacy.medicines.editTitle') : t('pharmacy.medicines.addTitle')">
      <form novalidate>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="form-group"><label class="form-label" for="med-name">{{ t('pharmacy.medicines.name') }}</label><input id="med-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" :placeholder="t('pharmacy.medicines.namePlaceholder')" /><div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label" for="med-cat">{{ t('pharmacy.medicines.category') }}</label><select id="med-cat" class="form-control form-select" :class="{ 'is-invalid': errors.category_id }" v-model="form.category_id"><option v-for="c in categories" :key="c.id" :value="c.id">{{ c.name }}</option></select><div v-if="errors.category_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.category_id }}</div></div>
          <div class="form-group"><label class="form-label" for="med-supp">{{ t('pharmacy.medicines.supplier') }}</label><select id="med-supp" class="form-control form-select" v-model="form.supplier_id"><option v-for="s in suppliers" :key="s.id" :value="s.id">{{ s.name }}</option></select></div>
        </div>
        <div class="grid grid-3">
          <div class="form-group"><label class="form-label" for="med-stock">{{ t('pharmacy.medicines.stock') }}</label><input id="med-stock" class="form-control" type="number" min="0" v-model.number="form.stock" /></div>
          <div class="form-group"><label class="form-label" for="med-min">{{ t('pharmacy.medicines.minLevel') }}</label><input id="med-min" class="form-control" type="number" min="0" v-model.number="form.reorder_level" /></div>
          <div class="form-group"><label class="form-label" for="med-unit">{{ t('pharmacy.medicines.unit') }}</label><input id="med-unit" class="form-control" v-model="form.unit" /></div>
        </div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label" for="med-price">{{ t('pharmacy.medicines.price') }}</label><input id="med-price" class="form-control" type="number" min="0" step="0.01" v-model.number="form.price" /></div>
          <div class="form-group"><label class="form-label" for="med-cost">{{ t('pharmacy.medicines.cost') }}</label><input id="med-cost" class="form-control" type="number" min="0" step="0.01" v-model.number="form.cost" /></div>
        </div>
        <div class="form-group"><label class="form-label" for="med-expiry">{{ t('pharmacy.medicines.expiryDate') }}</label><input id="med-expiry" class="form-control" type="date" v-model="form.expiry" /></div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">{{ t('pharmacy.medicines.cancel') }}</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ t('pharmacy.medicines.save') }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      :title="t('pharmacy.medicines.deleteTitle')"
      :message="t('pharmacy.medicines.deleteMessage', { name: deleteTarget?.name || t('pharmacy.medicines.thisMedicine') })"
      :confirm-text="t('pharmacy.medicines.deleteConfirm')"
      :loading="saving"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import IconButton from '../../components/common/IconButton.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getMedicines, getCategories, getSuppliers, createMedicine, updateMedicine, deleteMedicine } from '../../services/pharmacyService'
import { formatCurrency, toNumber, toDateKey } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'

const { t } = useI18n()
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
const errors = ref({})
const form = ref(blankForm())

const loading = ref(false)
const error = ref('')
const medicines = ref([])
const categories = ref([])
const suppliers = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    medicines.value = toList(await getMedicines())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  loadCategories()
  loadSuppliers()
}

async function loadCategories() {
  try {
    categories.value = toList(await getCategories())
  } catch {
    categories.value = []
  }
}

async function loadSuppliers() {
  try {
    suppliers.value = toList(await getSuppliers())
  } catch {
    suppliers.value = []
  }
}

onMounted(fetchAll)

const catIdOf = (m) => m.category_id ?? m.categoryId ?? (typeof m.category === 'object' && m.category ? m.category.id : m.category)
const catMetaOf = (m) => {
  const cat = categories.value.find((c) => String(c.id) === String(catIdOf(m)))
  return cat || { name: '—', color: 'var(--gray-400)', icon: 'bi-question' }
}
const catNameOf = (m) => catMetaOf(m).name
const minOf = (m) => toNumber(m.reorder_level ?? m.min_stock ?? m.min)
const stockOf = (m) => toNumber(m.stock)
const isLow = (m) => minOf(m) > 0 && stockOf(m) <= minOf(m)

const inStock = computed(() => medicines.value.filter((m) => !isLow(m)).length)
const low = computed(() => medicines.value.filter((m) => isLow(m)).length)
const stockValue = computed(() => medicines.value.reduce((s, m) => s + stockOf(m) * toNumber(m.cost), 0))

const metricCards = computed(() => [
  { id: 'total', label: t('pharmacy.medicines.total'), value: medicines.value.length, icon: 'bi bi-capsule', color: 'var(--primary)' },
  { id: 'healthy', label: t('pharmacy.medicines.healthy'), value: inStock.value, icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'low-stock', label: t('pharmacy.medicines.lowStock'), value: low.value, icon: 'bi bi-exclamation-triangle', color: 'var(--danger)' },
  { id: 'stock-value', label: t('pharmacy.medicines.stockValue'), value: medicines.value.length ? formatCurrency(stockValue.value) : '—', icon: 'bi bi-cash-stack', color: 'var(--teal)' },
])

const filtered = computed(() =>
  medicines.value.filter(
    (m) =>
      (!search.value || m.name.toLowerCase().includes(search.value.toLowerCase())) &&
      (!catFilter.value || String(catIdOf(m)) === catFilter.value) &&
      (!statusFilter.value || (statusFilter.value === 'low' ? isLow(m) : !isLow(m))) &&
      (!dateFilter.value || toDateKey(m.expiry) === dateFilter.value)
  )
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedMedicines = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

function blankForm() {
  return { name: '', category_id: categories.value[0]?.id ?? null, supplier_id: suppliers.value[0]?.id ?? null, stock: 0, reorder_level: 0, unit: 'box', price: 0, cost: 0, expiry: '' }
}
function openForm(m) {
  editing.value = m ? m.id : null
  form.value = m
    ? {
        name: m.name || '',
        category_id: catIdOf(m),
        supplier_id: m.supplier_id ?? m.supplierId ?? null,
        stock: stockOf(m),
        reorder_level: minOf(m),
        unit: m.unit || 'box',
        price: toNumber(m.price),
        cost: toNumber(m.cost),
        expiry: m.expiry ? String(m.expiry).slice(0, 10) : '',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

async function save() {
  if (saving.value) return
  errors.value = {}
  if (!form.value.name.trim()) {
    errors.value.name = t('pharmacy.medicines.namePlaceholder')
    return
  }
  saving.value = true
  try {
    const payload = {
      name: form.value.name.trim(),
      category_id: form.value.category_id ?? null,
      supplier_id: form.value.supplier_id ?? null,
      stock: form.value.stock ?? 0,
      reorder_level: form.value.reorder_level ?? 0,
      unit: form.value.unit,
      price: form.value.price ?? 0,
      cost: form.value.cost ?? 0,
      expiry: form.value.expiry || null,
    }
    if (editing.value) {
      await updateMedicine(editing.value, payload)
      toast.success(t('pharmacy.medicines.updatedSuccess'))
    } else {
      await createMedicine(payload)
      toast.success(t('pharmacy.medicines.addedSuccess'))
    }
    showForm.value = false
    currentPage.value = 1
    await fetchAll()
  } catch (e) {
    if (e.status === 422 && e.errors) errors.value = mapServerErrors(e.errors)
    else errors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}

function remove(m) {
  deleteTarget.value = m
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value || saving.value) return
  saving.value = true
  try {
    await deleteMedicine(deleteTarget.value.id)
    toast.success(t('pharmacy.medicines.deletedSuccess', { name: deleteTarget.value.name }))
    showDelete.value = false
    deleteTarget.value = null
    await fetchAll()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const currency = formatCurrency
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
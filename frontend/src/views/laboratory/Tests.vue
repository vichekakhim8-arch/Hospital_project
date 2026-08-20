<template>
  <div class="page">
    <PageHeader title="Available Diagnostics" subtitle="Test catalog and pricing for the laboratory.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          Add Test
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="laboratory-tests-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search tests…" label="Search tests" />
      <select class="form-select" v-model="filterCategory" aria-label="Filter by category" @change="currentPage = 1">
        <option value="">All Categories</option>
        <option v-for="c in categoryOptions" :key="c" :value="c">{{ c }}</option>
      </select>
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="currentPage = 1">
        <option value="">All Status</option>
        <option value="active">Active</option>
        <option value="inactive">Inactive</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" text="Loading tests…" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Test</th>
              <th>Code</th>
              <th>Category</th>
              <th>Turnaround</th>
              <th>Price</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="t in tests" :key="t.id">
              <td data-label="Test">
                <div class="cell-user">
                  <div class="avatar sm" style="background: var(--primary-soft); color: var(--primary)">
                    <i class="bi bi-eyedropper" aria-hidden="true"></i>
                  </div>
                  <div>
                    <div class="name">{{ t.name }}</div>
                    <div class="meta">#{{ t.id }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Code"><span class="muted">{{ t.code || '—' }}</span></td>
              <td data-label="Category"><span class="badge badge-primary">{{ t.category || '—' }}</span></td>
              <td data-label="Turnaround"><span class="muted">{{ t.turnaround_time ? `${t.turnaround_time}h` : '—' }}</span></td>
              <td data-label="Price"><span class="strong">{{ formatCurrency(t.price) }}</span></td>
              <td data-label="Status">
                <span class="badge" :class="t.status === 'active' ? 'badge-success' : 'badge-muted'">{{ t.status === 'active' ? 'Active' : 'Inactive' }}</span>
              </td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-pencil" label="Edit test" @click="openForm(t)" />
                  <IconButton icon="bi bi-trash" label="Delete test" tone="danger" @click="openDelete(t)" />
                </div>
              </td>
            </tr>
            <tr v-if="tests.length === 0">
              <td colspan="7">
                <EmptyState icon="bi bi-flask" title="No tests found" message="Try adjusting your search or filters.">
                  <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                </EmptyState>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} tests</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Test' : 'Add Test'">
      <form @submit.prevent="saveTest" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="t-name">Test name</label>
            <input id="t-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Complete Blood Count" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="t-code">Code</label>
            <input id="t-code" class="form-control" v-model="form.code" placeholder="e.g. CBC" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="t-category">Category</label>
            <input id="t-category" class="form-control" v-model="form.category" list="category-list" placeholder="e.g. Hematology" />
            <datalist id="category-list">
              <option v-for="c in categoryOptions" :key="c" :value="c"></option>
            </datalist>
          </div>
          <div class="form-group">
            <label class="form-label" for="t-status">Status</label>
            <select id="t-status" class="form-control form-select" v-model="form.status">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="t-desc">Description</label>
          <textarea id="t-desc" class="form-control" v-model="form.description" rows="2" placeholder="What this test measures"></textarea>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="t-turnaround">Turnaround (hours)</label>
            <input id="t-turnaround" class="form-control" type="number" min="0" step="0.5" v-model.number="form.turnaround_time" placeholder="e.g. 2" />
          </div>
          <div class="form-group">
            <label class="form-label" for="t-price">Price</label>
            <input id="t-price" class="form-control" type="number" min="0" step="0.01" :class="{ 'is-invalid': errors.price }" v-model.number="form.price" placeholder="e.g. 35" />
            <div v-if="errors.price" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.price }}</div>
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveTest" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Test' }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete test?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this test'} from the catalog. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useLaboratoryStore } from '../../stores/laboratoryStore'
import { formatCurrency } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()
const labStore = useLaboratoryStore()

const search = ref('')
const filterCategory = ref('')
const filterStatus = ref('')
const currentPage = ref(1)

const saving = ref(false)
const loading = ref(false)
const showForm = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const tests = computed(() => labStore.tests)
const total = computed(() => labStore.pagination.total)
const totalPages = computed(() => labStore.pagination.last_page || 1)
const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * labStore.pagination.per_page + 1))
const end = computed(() => Math.min(currentPage.value * labStore.pagination.per_page, total.value))

const categoryOptions = computed(() => [...new Set(labStore.tests.map((t) => t.category).filter(Boolean))])

const activeCount = computed(() => labStore.tests.filter((t) => t.status === 'active').length)
const metricCards = computed(() => [
  { id: 'total-tests', label: 'Total Tests', value: total.value, icon: 'bi bi-eyedropper', color: 'var(--primary)' },
  { id: 'active', label: 'Active', value: activeCount.value, icon: 'bi bi-check2-circle', color: 'var(--success)' },
  { id: 'inactive', label: 'Inactive', value: total.value - activeCount.value, icon: 'bi bi-pause-circle', color: 'var(--warning)' },
  { id: 'categories', label: 'Categories', value: categoryOptions.value.length, icon: 'bi bi-tags', color: 'var(--purple)' },
])

const load = async () => {
  loading.value = true
  try {
    await labStore.fetchTests({
      page: currentPage.value,
      search: search.value || undefined,
      category: filterCategory.value || undefined,
      status: filterStatus.value || undefined,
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

const form = ref(blankForm())

function blankForm() {
  return { name: '', code: '', category: '', description: '', price: null, turnaround_time: null, status: 'active' }
}

function openForm(t) {
  editing.value = t ? t.id : null
  form.value = t ? { ...t } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Test name is required'
  if (form.value.price === null || form.value.price === '' || Number(form.value.price) < 0) errs.price = 'Enter a valid price'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveTest() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      code: form.value.code,
      category: form.value.category,
      description: form.value.description,
      price: Number(form.value.price),
      turnaround_time: form.value.turnaround_time,
      status: form.value.status,
    }
    if (editing.value) {
      await labStore.editTest(editing.value, payload)
      toast.success('Test updated successfully')
    } else {
      await labStore.addTest(payload)
      toast.success('Test added successfully')
    }
    showForm.value = false
    await load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openDelete(t) {
  deleteTarget.value = t
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await labStore.removeTest(deleteTarget.value.id)
    toast.success(`Test ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

const hasActiveFilters = computed(() => Boolean(search.value || filterCategory.value || filterStatus.value))

const resetFilters = () => {
  search.value = ''
  filterCategory.value = ''
  filterStatus.value = ''
  currentPage.value = 1
}

onMounted(load)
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
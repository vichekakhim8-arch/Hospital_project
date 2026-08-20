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

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />

    <template v-else>
      <div class="toolbar">
        <SearchInput v-model="search" placeholder="Search tests…" label="Search tests" />
        <select class="form-select" v-model="filterCategory" aria-label="Filter by category">
          <option value="">All Categories</option>
          <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
        </select>
        <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
          <i class="bi bi-x-circle" aria-hidden="true"></i>
          Clear Filters
        </button>
      </div>

      <div class="test-grid">
        <div v-for="test in filteredTests" :key="test.id" class="test-card card card-hover">
          <div class="test-top">
            <div class="icon-box" :style="{ background: metaOf(test).color }">
              <i :class="metaOf(test).icon" aria-hidden="true"></i>
            </div>
            <span class="badge badge-primary">{{ test.category }}</span>
          </div>
          <div class="test-body">
            <h3>{{ test.name }}</h3>
            <p>{{ test.description }}</p>
          </div>
          <div class="meta-row">
            <span><i class="bi bi-clock-history" aria-hidden="true"></i> {{ test.turnaround }}</span>
            <span><i class="bi bi-currency-dollar" aria-hidden="true"></i> {{ formatCurrency(test.price) }}</span>
          </div>
          <div class="row-actions test-actions">
            <IconButton icon="bi bi-pencil" label="Edit test" @click="openForm(test)" />
            <IconButton icon="bi bi-trash" label="Delete test" tone="danger" @click="openDelete(test)" />
          </div>
        </div>

        <div v-if="filteredTests.length === 0" class="empty-wrap">
          <EmptyState icon="bi bi-flask" title="No tests found" message="Try adjusting your search or filters.">
            <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>
      </div>
    </template>

    <!-- Add / Edit test modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Test' : 'Add Test'">
      <form @submit.prevent="saveTest" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="t-name">Test name</label>
            <input id="t-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Complete Blood Count" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="t-category">Category</label>
            <select id="t-category" class="form-control form-select" v-model="form.category">
              <option v-for="c in categories" :key="c" :value="c">{{ c }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="t-desc">Description</label>
          <textarea id="t-desc" class="form-control" v-model="form.description" rows="2" placeholder="What this test measures"></textarea>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="t-turnaround">Turnaround</label>
            <input id="t-turnaround" class="form-control" v-model="form.turnaround" placeholder="e.g. 2 hours" />
          </div>
          <div class="form-group">
            <label class="form-label" for="t-price">Price</label>
            <input id="t-price" class="form-control" type="number" min="0" step="0.01" v-model.number="form.price" placeholder="e.g. 35" />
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

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete test?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this test'} from the catalog. This action cannot be undone.`"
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
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { formatCurrency, toNumber } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import { getTests, createTest, updateTest, deleteTest } from '../../services/laboratoryService'

const toast = useToast()

const defaultCategories = ['Hematology', 'Biochemistry', 'Microbiology', 'General', 'Endocrine', 'Nutritional']
const catMeta = {
  Hematology: { icon: 'bi bi-droplet-half', color: '#0284c7' },
  Biochemistry: { icon: 'bi bi-flask', color: '#16a34a' },
  Microbiology: { icon: 'bi bi-bug', color: '#7c3aed' },
  General: { icon: 'bi bi-capsule-pill', color: '#f59e0b' },
  Endocrine: { icon: 'bi bi-activity', color: '#0d9488' },
  Nutritional: { icon: 'bi bi-sun', color: '#64748b' },
}

const search = ref('')
const filterCategory = ref('')

const loading = ref(false)
const error = ref('')
const tests = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    tests.value = toList(await getTests())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

const categories = computed(() => [...new Set([...defaultCategories, ...tests.value.map((t) => t.category).filter(Boolean)])])

const metaOf = (t) => catMeta[t.category] || { icon: 'bi bi-flask', color: '#0284c7' }

const saving = ref(false)
const showForm = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  return { name: '', category: categories.value[0], description: '', turnaround: '', price: null }
}

function openForm(t) {
  editing.value = t ? t.id : null
  form.value = t
    ? { name: t.name, category: t.category, description: t.description || '', turnaround: t.turnaround || '', price: toNumber(t.price) }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Test name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveTest() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = { ...form.value, price: form.value.price ?? 0 }
    if (editing.value) {
      await updateTest(editing.value, payload)
      toast.success('Test updated successfully')
    } else {
      await createTest(payload)
      toast.success('Test added successfully')
    }
    showForm.value = false
    await fetchAll()
  } catch (e) {
    errors.value = mapServerErrors(e)
  } finally {
    saving.value = false
  }
}

function openDelete(t) {
  deleteTarget.value = t
  showDelete.value = true
}

async function confirmDelete() {
  if (saving.value) return
  saving.value = true
  try {
    await deleteTest(deleteTarget.value.id)
    toast.success(`Test ${deleteTarget.value.name} deleted`)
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
  filterCategory.value = ''
}

const hasActiveFilters = computed(() => Boolean(search.value || filterCategory.value))

const filteredTests = computed(() => {
  return tests.value.filter((t) => {
    const query = search.value.trim().toLowerCase()
    const matchesQuery =
      !query ||
      t.name?.toLowerCase().includes(query) ||
      (t.description || '').toLowerCase().includes(query) ||
      t.category?.toLowerCase().includes(query)
    const matchesCategory = !filterCategory.value || t.category === filterCategory.value
    return matchesQuery && matchesCategory
  })
})
</script>

<style scoped>
.test-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1rem;
}

.test-card {
  padding: 1rem 1.1rem;
  display: flex;
  flex-direction: column;
}

.test-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  margin-bottom: 0.85rem;
}

.icon-box {
  width: 44px;
  height: 44px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.15rem;
}

.test-body {
  flex: 1;
}

.test-card h3 {
  font-size: 15px;
  margin: 0 0 0.4rem;
}

.test-card p {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.5;
  font-size: 12.5px;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 0.85rem;
  padding-top: 0.7rem;
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 12px;
}

.meta-row span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.test-actions {
  justify-content: flex-end;
  margin-top: 0.6rem;
}

.empty-wrap {
  grid-column: 1 / -1;
}

@media (max-width: 640px) {
  .test-grid {
    grid-template-columns: 1fr;
  }
}
</style>
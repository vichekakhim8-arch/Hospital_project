<template>
  <div class="page">
    <PageHeader title="Categories" subtitle="Organize medicines into clear therapeutic groups.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-plus-circle" aria-hidden="true"></i> New Category</button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search categories…" label="Search categories" @update:model-value="onFilterChange" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <LoadingState v-if="store.loading" text="Loading categories…" />

    <template v-else>
      <div class="cat-grid">
        <div v-for="c in store.categories" :key="c.id" class="cat-card card card-hover">
          <div class="cat-top">
            <div class="cat-ic" :style="{ background: palette(c.id) }"><i class="bi bi-tags" aria-hidden="true"></i></div>
            <div class="row-actions">
              <IconButton icon="bi bi-pencil" label="Edit category" @click="openForm(c)" />
              <IconButton icon="bi bi-trash" label="Delete category" tone="danger" @click="remove(c)" />
            </div>
          </div>
          <h3 class="cat-name">{{ c.name }}</h3>
          <div v-if="c.description" class="cat-desc">{{ c.description }}</div>
          <div class="cat-count">{{ c.medicines_count }} medicines</div>
          <div class="cat-bar"><span :style="{ width: pct(c.medicines_count) + '%', background: palette(c.id) }" aria-hidden="true"></span></div>
          <div class="cat-meta">Status <strong>{{ c.status }}</strong></div>
        </div>
        <button class="cat-add card" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          <span>Add category</span>
        </button>
        <div v-if="!store.categories.length" class="cat-card card"><EmptyState icon="bi bi-tags" title="No categories found" message="Try adjusting your search." /></div>
      </div>

      <div class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} categories</span>
        <AppPagination :current-page="page" :total-pages="totalPages" @change="changePage" />
      </div>
    </template>

    <AppModal v-model="showForm" :title="editing ? 'Edit category' : 'New category'">
      <form novalidate>
        <div class="form-group">
          <label class="form-label" for="cat-name">Name</label>
          <input id="cat-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Antihistamines" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="cat-desc">Description</label>
          <textarea id="cat-desc" class="form-control" rows="2" v-model="form.description"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="cat-status">Status</label>
          <select id="cat-status" class="form-control form-select" v-model="form.status">
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Create' }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete category?"
      :message="`This will permanently delete the category ${deleteTarget?.name || ''}. This action cannot be undone.`"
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
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import { usePharmacyStore } from '../../stores/pharmacyStore'

const toast = useToast()
const store = usePharmacyStore()

const PALETTE = ['#2a7de1', '#10b981', '#8b5cf6', '#0ea5e9', '#ef4444', '#f59e0b', '#ec4899', '#14b8a6']
const palette = (id) => PALETTE[Number(id) % PALETTE.length]

const search = ref('')
const page = ref(1)
const perPage = 12
const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const deleting = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const errors = ref({})
const form = ref(blank())

const total = computed(() => store.pagination.total)
const totalPages = computed(() => Math.max(1, store.pagination.last_page))
const start = computed(() => (total.value ? (page.value - 1) * perPage + 1 : 0))
const end = computed(() => Math.min(page.value * perPage, total.value))
const hasActiveFilters = computed(() => Boolean(search.value))

const maxCount = computed(() => Math.max(1, ...store.categories.map((c) => Number(c.medicines_count) || 0)))
const pct = (n) => Math.round((Number(n || 0) / maxCount.value) * 100)

function blank() {
  return { name: '', description: '', status: 'active' }
}

function openForm(c) {
  editing.value = c ? c.id : null
  form.value = c ? { ...c } : blank()
  errors.value = {}
  showForm.value = true
}

function onFilterChange() {
  fetchList(1)
}

function changePage(p) {
  fetchList(p)
}

async function fetchList(p = 1) {
  try {
    await store.fetchCategories({ search: search.value, page: p, per_page: perPage })
    page.value = store.pagination.current_page || p
  } catch (error) {
    toast.error(error.message)
  }
}

async function save() {
  if (saving.value) return
  errors.value = {}
  if (!form.value.name.trim()) {
    errors.value.name = 'Category name is required'
    return
  }
  saving.value = true
  try {
    if (editing.value) {
      await store.editCategory(editing.value, form.value)
      toast.success('Category updated successfully')
    } else {
      await store.addCategory(form.value)
      toast.success('Category created successfully')
    }
    showForm.value = false
    await fetchList(page.value)
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function remove(c) {
  deleteTarget.value = c
  showDelete.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await store.removeCategory(deleteTarget.value.id)
    toast.success(`Category ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchList(page.value)
  } catch (error) {
    toast.error(error.message)
  } finally {
    deleting.value = false
  }
}

function resetFilters() {
  search.value = ''
  fetchList(1)
}

onMounted(async () => {
  try {
    await fetchList(1)
  } catch (error) {
    toast.error(error.message)
  }
})
</script>

<style scoped>
.cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 1rem;
}
.cat-card { padding: 1.1rem 1.25rem; }
.cat-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem; }
.cat-ic { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 1.15rem; box-shadow: 0 4px 12px rgba(0,0,0,0.12); }
.cat-name { font-size: 15px; margin-bottom: 2px; }
.cat-desc { color: var(--text-muted); font-size: 12.5px; margin-bottom: 0.4rem; }
.cat-count { color: var(--text-muted); font-size: 12.5px; margin-bottom: 0.7rem; }
.cat-bar { height: 6px; border-radius: 50px; background: var(--gray-100); overflow: hidden; margin-bottom: 0.6rem; }
.cat-bar span { display: block; height: 100%; border-radius: 50px; transition: width var(--transition); }
.cat-meta { font-size: 12.5px; color: var(--text-muted); }
.cat-meta strong { color: var(--text-strong); }

.cat-add {
  border: 2px dashed var(--border);
  background: transparent;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 0.5rem; color: var(--text-muted); cursor: pointer; min-height: 150px;
  font-weight: 600; transition: all var(--transition);
}
.cat-add i { font-size: 1.4rem; }
.cat-add:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-soft); }
.table-footer { border-top: 1px solid var(--border); padding-top: 0.85rem; padding-bottom: 0.85rem; }
</style>
<template>
  <div class="page">
    <PageHeader title="Suppliers" subtitle="Manage vendors and procurement relationships.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-plus-circle" aria-hidden="true"></i> Add Supplier</button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search suppliers…" label="Search suppliers" @update:model-value="onFilterChange" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <LoadingState v-if="store.loading" text="Loading suppliers…" />

    <template v-else>
      <div class="sup-grid">
        <div v-for="s in store.suppliers" :key="s.id" class="sup-card card card-hover">
          <div class="sup-head">
            <div class="sup-avatar">{{ getInitials(s.name) }}</div>
            <div class="row-actions">
              <IconButton icon="bi bi-pencil" label="Edit supplier" @click="openForm(s)" />
              <IconButton icon="bi bi-trash" label="Delete supplier" tone="danger" @click="remove(s)" />
            </div>
          </div>
          <h3 class="sup-name">{{ s.name }}</h3>
          <div class="sup-contact"><i class="bi bi-person" aria-hidden="true"></i> {{ s.contact_person || '—' }}</div>
          <div class="sup-line"><i class="bi bi-telephone" aria-hidden="true"></i> {{ s.phone || '—' }}</div>
          <div class="sup-line"><i class="bi bi-envelope" aria-hidden="true"></i> {{ s.email || '—' }}</div>
          <div v-if="s.address" class="sup-line"><i class="bi bi-geo-alt" aria-hidden="true"></i> {{ s.address }}</div>
          <div class="sup-stats">
            <div class="sup-stat"><span class="sup-val">{{ s.medicines_count }}</span><span class="sup-lbl">Medicines</span></div>
            <div class="sup-stat"><span class="sup-val">{{ s.status }}</span><span class="sup-lbl">Status</span></div>
          </div>
          <div class="sup-rel"><span class="badge" :class="s.status === 'active' ? 'badge-success' : 'badge-muted'">{{ s.status === 'active' ? 'Active' : 'Inactive' }}</span></div>
        </div>
        <div v-if="!store.suppliers.length" class="sup-card card"><EmptyState icon="bi bi-truck" title="No suppliers found" message="Try adjusting your search." /></div>
      </div>

      <div class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ store.pagination.total }} suppliers</span>
        <AppPagination :current-page="store.pagination.current_page" :total-pages="store.pagination.last_page" @change="changePage" />
      </div>
    </template>

    <AppModal v-model="showForm" :title="editing ? 'Edit supplier' : 'Add supplier'">
      <form novalidate>
        <div class="form-group">
          <label class="form-label" for="sup-name">Company</label>
          <input id="sup-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="sup-contact">Contact person</label>
            <input id="sup-contact" class="form-control" v-model="form.contact_person" />
          </div>
          <div class="form-group">
            <label class="form-label" for="sup-phone">Phone</label>
            <input id="sup-phone" class="form-control" v-model="form.phone" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="sup-email">Email</label>
          <input id="sup-email" class="form-control" type="email" v-model="form.email" />
        </div>
        <div class="form-group">
          <label class="form-label" for="sup-address">Address</label>
          <textarea id="sup-address" class="form-control" rows="2" v-model="form.address"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="sup-status">Status</label>
          <select id="sup-status" class="form-control form-select" v-model="form.status">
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
          {{ editing ? 'Save Changes' : 'Add Supplier' }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete supplier?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this supplier'} from your vendor list. This action cannot be undone.`"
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
import { getInitials } from '../../utils/formatters'

const toast = useToast()
const store = usePharmacyStore()

const search = ref('')
const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const deleting = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const errors = ref({})
const form = ref(blank())

const start = computed(() => (store.pagination.total ? (store.pagination.current_page - 1) * store.pagination.per_page + 1 : 0))
const end = computed(() => Math.min(store.pagination.current_page * store.pagination.per_page, store.pagination.total))
const hasActiveFilters = computed(() => Boolean(search.value))

function blank() {
  return { name: '', contact_person: '', phone: '', email: '', address: '', status: 'active' }
}

function openForm(s) {
  editing.value = s ? s.id : null
  form.value = s ? { ...s } : blank()
  errors.value = {}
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
    await store.fetchSuppliers({ search: search.value, page })
  } catch (error) {
    toast.error(error.message)
  }
}

async function save() {
  if (saving.value) return
  errors.value = {}
  if (!form.value.name.trim()) {
    errors.value.name = 'Company name is required'
    return
  }
  saving.value = true
  try {
    if (editing.value) {
      await store.editSupplier(editing.value, form.value)
      toast.success('Supplier updated successfully')
    } else {
      await store.addSupplier(form.value)
      toast.success('Supplier added successfully')
    }
    showForm.value = false
    await fetchList(store.pagination.current_page)
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function remove(s) {
  deleteTarget.value = s
  showDelete.value = true
}

async function confirmDelete() {
  deleting.value = true
  try {
    await store.removeSupplier(deleteTarget.value.id)
    toast.success(`Supplier ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchList(store.pagination.current_page)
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
.sup-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 1rem;
}
.sup-card { padding: 1.1rem 1.25rem; }
.sup-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem; }
.sup-avatar {
  width: 42px; height: 42px; border-radius: 12px;
  background: var(--primary-gradient); color: #fff;
  display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px;
}
.sup-name { font-size: 15px; margin-bottom: 0.35rem; }
.sup-contact { font-size: 13px; color: var(--text); font-weight: 500; margin-bottom: 0.25rem; }
.sup-line { font-size: 12.5px; color: var(--text-muted); margin-bottom: 0.2rem; }
.sup-contact i, .sup-line i { margin-right: 0.4rem; color: var(--gray-400); }
.sup-stats { display: flex; gap: 0.65rem; margin: 0.85rem 0 0.65rem; }
.sup-stat { flex: 1; background: var(--surface-2); border-radius: 8px; padding: 0.5rem; text-align: center; }
.sup-val { display: block; font-weight: 800; color: var(--text-strong); font-size: 15px; }
.sup-lbl { font-size: 10.5px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.4px; }
.sup-rel { margin-top: 0.4rem; }
.table-footer { border-top: 1px solid var(--border); padding-top: 0.85rem; padding-bottom: 0.85rem; }
</style>
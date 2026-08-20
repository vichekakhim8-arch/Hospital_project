<template>
  <div class="page">
    <PageHeader title="Permissions" subtitle="Fine-grained access control across the system.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-circle" aria-hidden="true"></i>
          New Permission
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-permissions-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search permissions…" label="Search permissions" />
      <select class="form-select" v-model="filterGroup" aria-label="Filter by group" @change="onFilterChange">
        <option value="">All Groups</option>
        <option v-for="g in groups" :key="g" :value="g">{{ statusLabel(g) }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <!-- Grouped matrix -->
    <div class="card view-fade">
      <LoadingState v-if="userStore.loading" text="Loading permissions…" :rows="4" />
      <div v-else class="card-pad">
        <div v-if="groupedPermissions.length === 0" class="card card-pad">
          <EmptyState icon="bi bi-key" title="No permissions found" message="Try adjusting your search or create a new permission.">
            <button class="btn btn-outline btn-sm" type="button" @click="openForm()">New Permission</button>
          </EmptyState>
        </div>

        <div v-for="group in groupedPermissions" :key="group.group" class="perm-group">
          <div class="perm-group-head">
            <span class="perm-group-name"><i class="bi bi-folder2-open" aria-hidden="true"></i> {{ statusLabel(group.group) }}</span>
            <span class="perm-count">{{ group.items.length }}</span>
          </div>
          <div class="perm-grid">
            <div v-for="p in group.items" :key="p.id" class="perm-chip">
              <div class="perm-chip-name">{{ p.name }}</div>
              <div class="perm-chip-slug">{{ p.slug || '—' }}</div>
              <div class="row-actions">
                <IconButton icon="bi bi-pencil" label="Edit permission" @click="openForm(p)" />
                <IconButton icon="bi bi-trash" label="Delete permission" tone="danger" @click="openDelete(p)" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Permission' : 'New Permission'">
      <form @submit.prevent="savePermission" novalidate>
        <div class="form-group">
          <label class="form-label" for="p-name">Name</label>
          <input id="p-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. View patients" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="p-slug">Slug</label>
            <input id="p-slug" class="form-control" v-model="form.slug" placeholder="e.g. view-patients" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-group">Group</label>
            <input id="p-group" class="form-control" v-model="form.group" list="group-options" placeholder="e.g. Patients" />
            <datalist id="group-options">
              <option v-for="g in groups" :key="g" :value="g" />
            </datalist>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="p-desc">Description</label>
          <textarea id="p-desc" class="form-control" rows="2" v-model="form.description" placeholder="What does this permission allow?"></textarea>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="savePermission" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Create Permission' }}
        </button>
      </template>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete permission?"
      :message="`This will permanently delete the ${deleteTarget?.name || 'permission'} permission. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useUserStore } from '../../stores/userStore'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()
const userStore = useUserStore()

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const search = ref('')
const filterGroup = ref('')

const saving = ref(false)
const showForm = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const form = ref(blankForm())

function blankForm() {
  return { name: '', slug: '', group: '', description: '' }
}

const groups = computed(() => {
  const set = new Set()
  userStore.permissions.forEach((p) => {
    if (p.group) set.add(p.group)
  })
  return [...set].sort()
})

const filteredPermissions = computed(() => {
  const q = search.value.toLowerCase()
  return userStore.permissions.filter((p) => {
    const matchSearch = !q || String(p.name).toLowerCase().includes(q) || String(p.slug || '').toLowerCase().includes(q)
    const matchGroup = !filterGroup.value || p.group === filterGroup.value
    return matchSearch && matchGroup
  })
})

const groupedPermissions = computed(() =>
  groups.value
    .map((g) => ({ group: g, items: filteredPermissions.value.filter((p) => p.group === g) }))
    .filter((g) => g.items.length)
)

function openForm(p) {
  editing.value = p ? p.id : null
  form.value = p ? { name: p.name || '', slug: p.slug || '', group: p.group || '', description: p.description || '' } : blankForm()
  errors.value = {}
  showForm.value = true
}

async function savePermission() {
  if (saving.value) return
  if (!form.value.name.trim()) {
    errors.value = { name: 'Permission name is required' }
    return
  }
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      slug: form.value.slug || form.value.name.toLowerCase().trim().replace(/\s+/g, '-'),
      group: form.value.group,
      description: form.value.description,
    }
    if (editing.value) {
      await userStore.editPermission(editing.value, payload)
      toast.success('Permission updated successfully')
    } else {
      await userStore.addPermission(payload)
      toast.success('Permission created')
    }
    showForm.value = false
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function openDelete(p) {
  deleteTarget.value = p
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await userStore.removePermission(deleteTarget.value.id)
    toast.success(`Permission ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
}

const resetFilters = () => {
  search.value = ''
  filterGroup.value = ''
}

const hasActiveFilters = computed(() => Boolean(search.value || filterGroup.value))

function onFilterChange() {
  // computed handles filtering reactively
}

const load = async () => {
  try {
    await userStore.fetchPermissions({ per_page: 100 })
  } catch (error) {
    toast.error(error.message)
  }
}

let searchTimer = null
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {}, 300)
})

onMounted(load)

const metricCards = computed(() => [
  { id: 'permissions', label: 'Permissions', value: userStore.permissions.length, icon: 'bi bi-key', color: 'var(--primary)' },
  { id: 'groups', label: 'Groups', value: groups.value.length, icon: 'bi bi-folder2-open', color: 'var(--success)' },
])
</script>

<style scoped>
.perm-group {
  margin-bottom: 1.5rem;
}

.perm-group:last-child {
  margin-bottom: 0;
}

.perm-group-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.6rem;
}

.perm-group-name {
  font-size: 14px;
  font-weight: 700;
  color: var(--text-strong);
  text-transform: capitalize;
}

.perm-count {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-muted);
  background: var(--surface-2);
  border-radius: 50px;
  padding: 1px 9px;
}

.perm-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 0.7rem;
}

.perm-chip {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.7rem 0.85rem;
  background: var(--surface);
  transition: border-color var(--transition), box-shadow var(--transition);
}

.perm-chip:hover {
  border-color: var(--gray-300);
  box-shadow: var(--shadow-xs);
}

.perm-chip-name {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-strong);
}

.perm-chip-slug {
  font-size: 11.5px;
  color: var(--text-muted);
  font-family: var(--font-mono, monospace);
  margin-bottom: 0.35rem;
}
</style>
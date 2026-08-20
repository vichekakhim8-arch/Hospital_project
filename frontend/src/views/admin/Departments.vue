<template>
  <div class="page">
    <PageHeader title="Departments" subtitle="Overview of hospital departments and their capacity.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-building-add" aria-hidden="true"></i>
          New Department
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-departments-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name or code…" label="Search departments" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="departments" />
    </div>

    <div class="card view-fade">
      <template v-if="view === 'table'">
        <LoadingState v-if="loading" text="Loading departments…" :rows="4" />
        <div v-else class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Department</th>
                <th>Code</th>
                <th class="text-right">Doctors</th>
                <th>Status</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in departments" :key="d.id">
                <td data-label="Department">
                  <div class="cell-user">
                    <div class="avatar sm" :style="{ background: d.color || 'var(--primary)' }"><i :class="d.icon || 'bi bi-building'" aria-hidden="true"></i></div>
                    <div>
                      <div class="name">{{ d.name }}</div>
                      <div class="meta">{{ d.description }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Code"><span class="muted">{{ d.code || '—' }}</span></td>
                <td data-label="Doctors" class="text-right">{{ d.doctors_count }}</td>
                <td data-label="Status"><StatusBadge :status="statusLabel(d.status)" /></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View department" @click="openView(d)" />
                    <IconButton icon="bi bi-pencil" label="Edit department" @click="openForm(d)" />
                    <IconButton icon="bi bi-trash" label="Delete department" tone="danger" @click="openDelete(d)" />
                  </div>
                </td>
              </tr>
              <tr v-if="departments.length === 0">
                <td colspan="5">
                  <EmptyState icon="bi bi-building" title="No departments found" message="Add a department to get started.">
                    <button class="btn btn-outline btn-sm" type="button" @click="openForm()">Add Department</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <div v-else class="card-pad">
        <div class="list-grid">
          <div class="card card-hover card-pad" v-for="d in departments" :key="d.id">
            <div class="flex items-center gap-3 dept-head">
              <div class="dept-icon" :style="{ background: d.color || 'var(--primary)' }"><i :class="d.icon || 'bi bi-building'" aria-hidden="true"></i></div>
              <div class="dept-id">
                <div class="dept-name">{{ d.name }}</div>
                <div class="muted dept-meta">{{ d.code || '—' }}</div>
              </div>
              <StatusBadge :status="statusLabel(d.status)" style="margin-left: auto" />
            </div>

            <p class="muted" style="font-size: 13px; margin: 0 0 0.85rem">{{ d.description || 'No description.' }}</p>

            <div class="dept-stats">
              <div class="dept-stat">
                <span class="muted">Doctors</span>
                <strong>{{ d.doctors_count }}</strong>
              </div>
            </div>

            <div class="row-actions mt-3">
              <IconButton icon="bi bi-eye" label="View department" @click="openView(d)" />
              <IconButton icon="bi bi-pencil" label="Edit department" @click="openForm(d)" />
              <IconButton icon="bi bi-trash" label="Delete department" tone="danger" @click="openDelete(d)" />
            </div>
          </div>
        </div>
        <EmptyState v-if="departments.length === 0" icon="bi bi-building" title="No departments found" message="Add a department to get started.">
          <button class="btn btn-outline btn-sm" type="button" @click="openForm()">Add Department</button>
        </EmptyState>
      </div>

      <div v-if="pagination.last_page > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ pagination.total }} departments</span>
        <AppPagination :current-page="pagination.current_page" :total-pages="pagination.last_page" @change="goPage" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Department' : 'New Department'">
      <form @submit.prevent="saveDepartment" novalidate>
        <div class="form-group">
          <label class="form-label" for="d-name">Department name</label>
          <input id="d-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Cardiology" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="d-code">Code</label>
            <input id="d-code" class="form-control" v-model="form.code" placeholder="e.g. CARD" />
          </div>
          <div class="form-group">
            <label class="form-label" for="d-status">Status</label>
            <select id="d-status" class="form-control form-select" v-model="form.status">
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="d-desc">Description</label>
          <textarea id="d-desc" class="form-control" rows="2" v-model="form.description" placeholder="What this department does…"></textarea>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="d-icon">Icon</label>
            <select id="d-icon" class="form-control form-select" v-model="form.icon">
              <option v-for="i in iconPalette" :key="i" :value="i">{{ i }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="d-color">Color</label>
            <input id="d-color" class="form-control" type="color" v-model="form.color" style="padding: 2px; height: 42px" />
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveDepartment" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Department' }}
        </button>
      </template>
    </AppModal>

    <!-- View modal -->
    <AppModal v-model="showView" :title="viewing ? viewing.name : 'Department'">
      <div v-if="viewing" class="dept-view">
        <div class="flex items-center gap-3" style="margin-bottom: 1rem">
          <div class="dept-icon" :style="{ background: viewing.color || 'var(--primary)' }"><i :class="viewing.icon || 'bi bi-building'" aria-hidden="true"></i></div>
          <div>
            <div class="strong" style="font-size: 16px">{{ viewing.name }}</div>
            <div class="muted" style="font-size: 13px">{{ viewing.code || '—' }}</div>
          </div>
          <StatusBadge :status="statusLabel(viewing.status)" style="margin-left: auto" />
        </div>
        <div class="divider"></div>
        <div class="dept-view-grid">
          <div class="dept-view-field">
            <span class="dept-view-label">Doctors</span>
            <span class="dept-view-value">{{ viewing.doctors_count }}</span>
          </div>
          <div class="dept-view-field">
            <span class="dept-view-label">Description</span>
            <span class="dept-view-value">{{ viewing.description || '—' }}</span>
          </div>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete department?"
      :message="`This will permanently delete ${deleteTarget?.name || 'this department'} and its configuration. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { departmentService } from '../../services/departmentService'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import IconButton from '../../components/common/IconButton.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import StatusBadge from '../../components/common/StatusBadge.vue'

const toast = useToast()

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str
    .split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ')
}

const iconPalette = ['bi bi-heart-pulse', 'bi bi-brain', 'bi bi-bandaid', 'bi bi-emoji-smile', 'bi bi-image', 'bi bi-capsule-pill', 'bi bi-droplet-half', 'bi bi-brightness-high', 'bi bi-eye']

const view = ref('table')
const search = ref('')
const currentPage = ref(1)

const departments = ref([])
const pagination = ref({ current_page: 1, last_page: 1, per_page: 20, total: 0 })
const loading = ref(false)

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const PER_PAGE = 20

const form = ref(blankForm())

function blankForm() {
  return { name: '', code: '', description: '', icon: iconPalette[0], color: '#2a7de1', status: 'active' }
}

function openForm(d) {
  editing.value = d ? d.id : null
  form.value = d
    ? { name: d.name, code: d.code || '', description: d.description || '', icon: d.icon || iconPalette[0], color: d.color || '#2a7de1', status: d.status || 'active' }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Department name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function saveDepartment() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      code: form.value.code,
      description: form.value.description,
      icon: form.value.icon,
      color: form.value.color,
      status: form.value.status,
    }
    if (editing.value) {
      await departmentService.updateDepartment(editing.value, payload)
      toast.success('Department updated successfully')
    } else {
      await departmentService.createDepartment(payload)
      toast.success('Department added successfully')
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

function openView(d) {
  viewing.value = d
  showView.value = true
}

function openDelete(d) {
  deleteTarget.value = d
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await departmentService.deleteDepartment(deleteTarget.value.id)
    toast.success(`Department ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  }
}

const handleExport = () => {
  toast.info('Department export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value))

const load = async () => {
  loading.value = true
  try {
    const res = await departmentService.getDepartments({ search: search.value, page: currentPage.value, per_page: PER_PAGE })
    const data = res?.data ?? res ?? {}
    departments.value = data.data || []
    pagination.value = {
      current_page: data.current_page || 1,
      last_page: data.last_page || 1,
      per_page: data.per_page || PER_PAGE,
      total: data.total || 0,
    }
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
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

onMounted(load)

const start = computed(() => (pagination.value.total === 0 ? 0 : (pagination.value.current_page - 1) * pagination.value.per_page + 1))
const end = computed(() => Math.min(pagination.value.current_page * pagination.value.per_page, pagination.value.total))

const totalDoctors = computed(() => departments.value.reduce((sum, d) => sum + (d.doctors_count || 0), 0))
const activeCount = computed(() => departments.value.filter((d) => String(d.status || '').toLowerCase() === 'active').length)

const metricCards = computed(() => [
  { id: 'departments', label: 'Departments', value: pagination.value.total, icon: 'bi bi-building', color: 'var(--primary)' },
  { id: 'doctors', label: 'Doctors', value: totalDoctors.value, icon: 'bi bi-person-badge', color: 'var(--success)' },
  { id: 'active', label: 'Active', value: activeCount.value, icon: 'bi bi-check2-circle', color: 'var(--warning)' },
])
</script>

<style scoped>
.dept-head {
  margin-bottom: 1rem;
}

.dept-id {
  min-width: 0;
  flex: 1;
}

.dept-name {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dept-meta {
  font-size: 12.5px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dept-icon {
  width: 42px;
  height: 42px;
  min-width: 42px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.15rem;
  box-shadow: var(--shadow-sm);
}

.dept-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  background: var(--surface-2);
  border-radius: var(--radius-sm);
  padding: 0.65rem;
  text-align: center;
}

.dept-stat {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.dept-stat span {
  font-size: 11.5px;
}

.dept-stat strong {
  font-size: 15px;
  color: var(--text-strong);
}

/* View modal */
.dept-view-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.9rem;
}

.dept-view-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dept-view-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.dept-view-value {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-strong);
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
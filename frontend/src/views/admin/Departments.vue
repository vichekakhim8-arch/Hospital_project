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

    <DraggableStatGrid v-if="!loading && !error" :cards="metricCards" storage-key="admin-departments-card-order" />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name or head…" label="Search departments" />
      <select class="form-select" v-model="filterHead" aria-label="Filter by department head" @change="currentPage = 1">
        <option value="">All Heads</option>
        <option v-for="h in headOptions" :key="h" :value="h">{{ h }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="departments" />
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchDepartments" />

      <template v-else-if="view === 'table'">
        <div v-if="pagedDepartments.length" class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Department</th>
                <th class="text-right">Doctors</th>
                <th class="text-right">Nurses</th>
                <th class="text-right">Beds</th>
                <th>Occupancy</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="d in pagedDepartments" :key="d.id ?? d.name">
                <td data-label="Department">
                  <div class="cell-user">
                    <div class="avatar sm" :style="{ background: d.color }"><i :class="d.icon" aria-hidden="true"></i></div>
                    <div>
                      <div class="name">{{ d.name || '–' }}</div>
                      <div class="meta">{{ d.head || '–' }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Doctors" class="text-right">{{ d.doctors ?? '–' }}</td>
                <td data-label="Nurses" class="text-right">{{ d.nurses ?? '–' }}</td>
                <td data-label="Beds" class="text-right">{{ d.beds ?? '–' }}</td>
                <td data-label="Occupancy">
                  <div class="occ-cell">
                    <div class="dept-bar-track"><div class="dept-bar" :style="{ width: Math.min(100, toNumber(d.occupancy)) + '%', background: d.color }"></div></div>
                    <span class="muted">{{ toNumber(d.occupancy) }}%</span>
                  </div>
                </td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View department" @click="openView(d)" />
                    <IconButton icon="bi bi-pencil" label="Edit department" @click="openForm(d)" />
                    <IconButton icon="bi bi-trash" label="Delete department" tone="danger" @click="openDelete(d)" />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="card-pad">
          <EmptyState icon="bi bi-building" title="No departments found" message="Add a department to get started.">
            <button class="btn btn-outline btn-sm" type="button" @click="openForm()">Add Department</button>
          </EmptyState>
        </div>
      </template>

      <template v-else>
        <div v-if="pagedDepartments.length" class="card-pad">
          <div class="list-grid">
            <div class="card card-hover card-pad" v-for="d in pagedDepartments" :key="d.id ?? d.name">
              <div class="flex items-center gap-3 dept-head">
                <div class="dept-icon" :style="{ background: d.color }"><i :class="d.icon" aria-hidden="true"></i></div>
                <div class="dept-id">
                  <div class="dept-name">{{ d.name || '–' }}</div>
                  <div class="muted dept-meta">{{ d.head || '–' }}</div>
                </div>
              </div>

              <div class="dept-stats">
                <div class="dept-stat">
                  <span class="muted">Doctors</span>
                  <strong>{{ d.doctors ?? '–' }}</strong>
                </div>
                <div class="dept-stat">
                  <span class="muted">Nurses</span>
                  <strong>{{ d.nurses ?? '–' }}</strong>
                </div>
                <div class="dept-stat">
                  <span class="muted">Beds</span>
                  <strong>{{ d.beds ?? '–' }}</strong>
                </div>
              </div>

              <div class="flex items-center justify-between dept-occ">
                <span class="muted">Occupancy</span>
                <span class="strong">{{ toNumber(d.occupancy) }}%</span>
              </div>
              <div class="dept-bar-track">
                <div class="dept-bar" :style="{ width: Math.min(100, toNumber(d.occupancy)) + '%', background: d.color }"></div>
              </div>

              <div class="row-actions mt-3">
                <IconButton icon="bi bi-eye" label="View department" @click="openView(d)" />
                <IconButton icon="bi bi-pencil" label="Edit department" @click="openForm(d)" />
                <IconButton icon="bi bi-trash" label="Delete department" tone="danger" @click="openDelete(d)" />
              </div>
            </div>
          </div>
        </div>
        <div v-else class="card-pad">
          <EmptyState icon="bi bi-building" title="No departments found" message="Add a department to get started.">
            <button class="btn btn-outline btn-sm" type="button" @click="openForm()">Add Department</button>
          </EmptyState>
        </div>
      </template>

      <div v-if="!loading && !error && totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} departments</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Department' : 'New Department'">
      <div v-if="errors.form" class="alert alert-danger">
        <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
        {{ errors.form }}
      </div>
      <form @submit.prevent="saveDepartment" novalidate>
        <div class="form-group">
          <label class="form-label" for="d-name">Department name</label>
          <input id="d-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Cardiology" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="d-head">Department head</label>
          <input id="d-head" class="form-control" v-model="form.head" placeholder="e.g. Dr. John Doe" />
        </div>
        <div class="grid grid-3">
          <div class="form-group">
            <label class="form-label" for="d-doctors">Doctors</label>
            <input id="d-doctors" class="form-control" type="number" min="0" v-model.number="form.doctors" />
          </div>
          <div class="form-group">
            <label class="form-label" for="d-nurses">Nurses</label>
            <input id="d-nurses" class="form-control" type="number" min="0" v-model.number="form.nurses" />
          </div>
          <div class="form-group">
            <label class="form-label" for="d-beds">Beds</label>
            <input id="d-beds" class="form-control" type="number" min="0" v-model.number="form.beds" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="d-occupancy">Occupancy (%)</label>
          <input id="d-occupancy" class="form-control" type="number" min="0" max="100" v-model.number="form.occupancy" />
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

    <AppModal v-model="showView" :title="viewing ? viewing.name : 'Department'">
      <div v-if="viewing" class="dept-view">
        <div class="flex items-center gap-3" style="margin-bottom: 1rem">
          <div class="dept-icon" :style="{ background: viewing.color }"><i :class="viewing.icon" aria-hidden="true"></i></div>
          <div>
            <div class="strong" style="font-size: 16px">{{ viewing.name || '–' }}</div>
            <div class="muted" style="font-size: 13px">{{ viewing.head || '–' }}</div>
          </div>
        </div>
        <div class="divider"></div>
        <div class="dept-view-grid">
          <div class="dept-view-field">
            <span class="dept-view-label">Doctors</span>
            <span class="dept-view-value">{{ viewing.doctors ?? '–' }}</span>
          </div>
          <div class="dept-view-field">
            <span class="dept-view-label">Nurses</span>
            <span class="dept-view-value">{{ viewing.nurses ?? '–' }}</span>
          </div>
          <div class="dept-view-field">
            <span class="dept-view-label">Beds</span>
            <span class="dept-view-value">{{ viewing.beds ?? '–' }}</span>
          </div>
          <div class="dept-view-field">
            <span class="dept-view-label">Occupancy</span>
            <span class="dept-view-value">{{ toNumber(viewing.occupancy) }}%</span>
          </div>
        </div>
        <div class="divider"></div>
        <div class="flex items-center justify-between">
          <span class="muted" style="font-size: 13px">Capacity usage</span>
          <span class="strong" style="font-size: 13px">{{ toNumber(viewing.occupancy) }}%</span>
        </div>
        <div class="dept-bar-track" style="margin-top: 0.4rem">
          <div class="dept-bar" :style="{ width: Math.min(100, toNumber(viewing.occupancy)) + '%', background: viewing.color }"></div>
        </div>
      </div>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete department?"
      :message="`This will permanently delete ${deleteTarget?.name || 'this department'} and its configuration. This action cannot be undone.`"
      confirm-text="Delete"
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import IconButton from '../../components/common/IconButton.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { toNumber } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import {
  getDepartments,
  createDepartment,
  updateDepartment,
  deleteDepartment,
} from '../../services/departmentService'

const toast = useToast()

const iconPalette = ['bi bi-heart-pulse', 'bi bi-brain', 'bi bi-bandaid', 'bi bi-emoji-smile', 'bi bi-image', 'bi bi-capsule-pill', 'bi bi-droplet-half', 'bi bi-brightness-high', 'bi bi-eye']
const colorPalette = ['#0284c7', '#0d9488', '#16a34a', '#f59e0b', '#dc2626', '#38bdf8', '#7c3aed', '#64748b', '#94a3b8']

const view = ref('table')
const search = ref('')
const filterHead = ref('')

const currentPage = ref(1)
const perPage = 8

const loading = ref(false)
const saving = ref(false)
const deleting = ref(false)
const error = ref('')
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const departments = ref([])

const decorate = (list) =>
  list.map((d, i) => ({
    ...d,
    icon: d.icon || iconPalette[i % iconPalette.length],
    color: d.color || colorPalette[i % colorPalette.length],
  }))

const form = ref(blankForm())

function blankForm() {
  return { name: '', head: '', doctors: 0, nurses: 0, beds: 0, occupancy: 0 }
}

const entityId = (d) => d?.id ?? d?.name

async function fetchDepartments() {
  loading.value = true
  error.value = ''
  try {
    const res = await getDepartments()
    const list = res?.data ?? res?.items ?? res ?? []
    departments.value = decorate(Array.isArray(list) ? list : [])
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

function openForm(d) {
  editing.value = d ? entityId(d) : null
  form.value = d
    ? { name: d.name, head: d.head, doctors: d.doctors, nurses: d.nurses, beds: d.beds, occupancy: d.occupancy }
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

function payload() {
  const f = form.value
  return {
    name: f.name,
    head: f.head,
    doctors: f.doctors,
    nurses: f.nurses,
    beds: f.beds,
    occupancy: f.occupancy,
  }
}

async function saveDepartment() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) {
      await updateDepartment(editing.value, payload())
      toast.success('Department updated successfully')
    } else {
      await createDepartment(payload())
      toast.success('Department added successfully')
    }
    showForm.value = false
    currentPage.value = 1
    await fetchDepartments()
  } catch (e) {
    if (e.status === 422 && e.errors) {
      errors.value = mapServerErrors(e.errors)
    } else {
      errors.value = { form: e.message }
      toast.error(e.message)
    }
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
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deleteDepartment(entityId(deleteTarget.value))
    toast.success(`Department ${deleteTarget.value.name} deleted`)
    showDelete.value = false
    deleteTarget.value = null
    await fetchDepartments()
  } catch (e) {
    toast.error(e.message)
  } finally {
    deleting.value = false
  }
}

const handleExport = () => {
  toast.info('Department export is being prepared…')
}

const headOptions = computed(() => [...new Set(departments.value.map((d) => d.head).filter(Boolean))])

const resetFilters = () => {
  search.value = ''
  filterHead.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterHead.value))

const filtered = computed(() =>
  departments.value.filter((d) => {
    const q = search.value.toLowerCase()
    const name = String(d.name || '')
    const head = String(d.head || '')
    const matchSearch = !q || name.toLowerCase().includes(q) || head.toLowerCase().includes(q)
    const matchHead = !filterHead.value || d.head === filterHead.value
    return matchSearch && matchHead
  })
)

const totalStaff = computed(() => departments.value.reduce((sum, d) => sum + toNumber(d.doctors) + toNumber(d.nurses), 0))
const totalBeds = computed(() => departments.value.reduce((sum, d) => sum + toNumber(d.beds), 0))
const avgOccupancy = computed(() =>
  departments.value.length ? Math.round(departments.value.reduce((sum, d) => sum + toNumber(d.occupancy), 0) / departments.value.length) : 0
)

const metricCards = computed(() => [
  { id: 'departments', label: 'Departments', value: departments.value.length, icon: 'bi bi-building', color: 'var(--primary)' },
  { id: 'staff-members', label: 'Staff Members', value: totalStaff.value, icon: 'bi bi-people', color: 'var(--success)' },
  { id: 'total-beds', label: 'Total Beds', value: totalBeds.value, icon: 'bi bi-door-closed', color: 'var(--warning)' },
  { id: 'avg-occupancy', label: 'Avg. Occupancy', value: `${avgOccupancy.value}%`, icon: 'bi bi-activity', color: 'var(--teal)' },
])

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedDepartments = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

watch([search, filterHead], () => {
  currentPage.value = 1
})

onMounted(fetchDepartments)
</script>

<style scoped>
.occ-cell {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  min-width: 150px;
}

.occ-cell .dept-bar-track {
  flex: 1;
}

.alert-danger {
  margin-bottom: 1rem;
}

.dept-head {
  margin-bottom: 1rem;
}

.dept-id {
  min-width: 0;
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

.dept-occ {
  margin: 0.9rem 0 0.4rem;
  font-size: 12.5px;
}

.dept-bar-track {
  height: 7px;
  background: var(--gray-200);
  border-radius: 10px;
  overflow: hidden;
}

.dept-bar {
  height: 100%;
  border-radius: 10px;
  transition: width 0.6s ease;
}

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
<template>
  <div class="page">
    <PageHeader title="Laboratory" subtitle="Test requests and results management.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-flask" aria-hidden="true"></i>
          New Request
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-laboratory-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by patient, test or requester…" label="Search lab requests" />
      <select class="form-select" v-model="filterResult" aria-label="Filter by result" @change="currentPage = 1">
        <option value="">All Results</option>
        <option v-for="r in resultOptions" :key="r" :value="r">{{ r }}</option>
      </select>
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
      <ViewToggle v-model="view" storage-key="laboratory" />
    </div>

    <!-- Table / Card list -->
    <div class="card view-fade">
      <template v-if="view === 'table'">
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Patient</th>
                <th>Test</th>
                <th>Requested By</th>
                <th>Date</th>
                <th>Result</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="l in pagedLabs" :key="l.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ ini(l.patient) }}</div>
                    <div class="name">{{ l.patient }}</div>
                  </div>
                </td>
                <td data-label="Test">{{ l.test }}</td>
                <td data-label="Requested By">{{ l.by }}</td>
                <td data-label="Date"><span class="muted">{{ l.date }}</span></td>
                <td data-label="Result"><span class="badge" :class="resultClass(l.result)">{{ l.result }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View request" @click="openView(l)" />
                    <IconButton icon="bi bi-pencil" label="Edit request" @click="openForm(l)" />
                    <IconButton icon="bi bi-trash" label="Delete request" tone="danger" @click="openDelete(l)" />
                  </div>
                </td>
              </tr>
              <tr v-if="pagedLabs.length === 0">
                <td colspan="6">
                  <EmptyState icon="bi bi-clipboard-x" title="No requests found" message="Try adjusting your search or filters.">
                    <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </template>

      <div v-else class="card-pad">
        <div class="list-grid">
          <DataCard
            v-for="l in pagedLabs"
            :key="l.id"
            :avatar="ini(l.patient)"
            :title="l.patient"
            :subtitle="l.test"
            :id-tag="`Request #${l.id}`"
            :status="l.result"
            :status-class="resultClass(l.result)"
          >
            <div class="entity-meta"><i class="bi bi-person-badge" aria-hidden="true"></i><span>{{ l.by }}</span></div>
            <div class="entity-meta"><i class="bi bi-calendar3" aria-hidden="true"></i><span>{{ l.date }}</span></div>
            <template #actions>
              <div class="row-actions">
                <IconButton icon="bi bi-eye" label="View request" @click="openView(l)" />
                <IconButton icon="bi bi-pencil" label="Edit request" @click="openForm(l)" />
                <IconButton icon="bi bi-trash" label="Delete request" tone="danger" @click="openDelete(l)" />
              </div>
            </template>
          </DataCard>
        </div>
        <EmptyState v-if="pagedLabs.length === 0" icon="bi bi-clipboard-x" title="No requests found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} requests</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <!-- Add / Edit modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Request' : 'New Request'">
      <form @submit.prevent="saveRequest" novalidate>
        <div class="form-group">
          <label class="form-label" for="l-patient">Patient</label>
          <input id="l-patient" class="form-control" :class="{ 'is-invalid': errors.patient }" v-model="form.patient" placeholder="e.g. Emily Davis" />
          <div v-if="errors.patient" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="l-test">Test</label>
            <input id="l-test" class="form-control" v-model="form.test" placeholder="e.g. Complete Blood Count" />
          </div>
          <div class="form-group">
            <label class="form-label" for="l-by">Requested By</label>
            <input id="l-by" class="form-control" v-model="form.by" placeholder="e.g. Dr. Lucy Smith" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="l-date">Date</label>
            <input id="l-date" class="form-control" v-model="form.date" placeholder="e.g. Aug 17" />
          </div>
          <div class="form-group">
            <label class="form-label" for="l-result">Result</label>
            <select id="l-result" class="form-control form-select" v-model="form.result">
              <option v-for="r in resultOptions" :key="r" :value="r">{{ r }}</option>
            </select>
          </div>
        </div>
      </form>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveRequest" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Request' }}
        </button>
      </template>
    </AppModal>

    <!-- View modal -->
    <AppModal v-model="showView" :title="`Lab Request #${viewing?.id || ''}`">
      <div v-if="viewing" class="view-grid">
        <div class="view-field">
          <span class="view-label">Patient</span>
          <span class="view-value">{{ viewing.patient }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Test</span>
          <span class="view-value">{{ viewing.test }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Requested By</span>
          <span class="view-value">{{ viewing.by }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Date</span>
          <span class="view-value">{{ viewing.date }}</span>
        </div>
        <div class="view-field">
          <span class="view-label">Result</span>
          <span class="view-value"><span class="badge" :class="resultClass(viewing.result)">{{ viewing.result }}</span></span>
        </div>
      </div>
    </AppModal>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete request?"
      :message="`This will permanently delete the lab request for ${deleteTarget?.patient || 'this patient'}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import ViewToggle from '../../components/common/ViewToggle.vue'
import DataCard from '../../components/common/DataCard.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import { toDateKey } from '../../utils/formatters.js'

const toast = useToast()

const resultOptions = ['Ready', 'Pending', 'In Progress']

const search = ref('')
const filterResult = ref('')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 6
const view = ref('table')

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const errors = ref({})

const labs = ref([
  { id: 1, patient: 'Emily Davis', test: 'Complete Blood Count', by: 'Dr. Lucy Smith', date: 'Aug 17', result: 'Ready' },
  { id: 2, patient: 'Michael Chen', test: 'MRI Brain', by: 'Dr. Maria Garcia', date: 'Aug 17', result: 'Pending' },
  { id: 3, patient: 'Robert Wilson', test: 'X-Ray Femur', by: 'Dr. Ahmed Khan', date: 'Aug 16', result: 'In Progress' },
  { id: 4, patient: 'Sarah Johnson', test: 'Lipid Profile', by: 'Dr. John Doe', date: 'Aug 16', result: 'Ready' },
  { id: 5, patient: 'David Brown', test: 'Biopsy', by: 'Dr. Nina Patel', date: 'Aug 15', result: 'Pending' },
])

const form = ref(blankForm())

function blankForm() {
  return { patient: '', test: '', by: '', date: '', result: resultOptions[1] }
}

function openForm(l) {
  editing.value = l ? l.id : null
  form.value = l ? { ...l } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient.trim()) errs.patient = 'Patient name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function saveRequest() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = labs.value.findIndex((x) => x.id === editing.value)
      if (i > -1) labs.value[i] = { ...labs.value[i], ...form.value }
      toast.success('Lab request updated successfully')
    } else {
      const id = Math.max(0, ...labs.value.map((x) => x.id)) + 1
      labs.value.unshift({ ...form.value, id })
      toast.success('Lab request created')
    }
    saving.value = false
    showForm.value = false
    currentPage.value = 1
  }, 400)
}

function openView(l) {
  viewing.value = l
  showView.value = true
}

function openDelete(l) {
  deleteTarget.value = l
  showDelete.value = true
}

function confirmDelete() {
  labs.value = labs.value.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Lab request for ${deleteTarget.value.patient} deleted`)
  showDelete.value = false
  deleteTarget.value = null
}

const handleExport = () => {
  toast.info('Lab export is being prepared…')
}

const resetFilters = () => {
  search.value = ''
  filterResult.value = ''
  dateFilter.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterResult.value || dateFilter.value))

const filtered = computed(() =>
  labs.value.filter((l) => {
    const q = search.value.toLowerCase()
    const matchSearch = !q || l.patient.toLowerCase().includes(q) || l.test.toLowerCase().includes(q) || l.by.toLowerCase().includes(q)
    const matchResult = !filterResult.value || l.result === filterResult.value
    const matchDate = !dateFilter.value || toDateKey(l.date) === dateFilter.value
    return matchSearch && matchResult && matchDate
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedLabs = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

const countBy = (r) => labs.value.filter((l) => l.result === r).length

const metricCards = computed(() => [
  { id: 'requests', label: 'Requests', value: labs.value.length, icon: 'bi bi-clipboard-data', color: 'var(--primary)' },
  { id: 'in-progress', label: 'In Progress', value: countBy('In Progress'), icon: 'bi bi-hourglass-split', color: 'var(--warning)' },
  { id: 'completed', label: 'Completed', value: countBy('Ready'), icon: 'bi bi-check2-all', color: 'var(--success)' },
])

const resultClass = (r) => (r === 'Ready' ? 'badge-success' : r === 'Pending' ? 'badge-warning' : 'badge-info')

const ini = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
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

/* View modal */
.view-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.view-field {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.view-label {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.view-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-strong);
}
</style>

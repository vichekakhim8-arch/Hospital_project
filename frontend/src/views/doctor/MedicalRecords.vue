<template>
  <div class="page">
    <PageHeader title="Medical Records" subtitle="Access and maintain patient medical records.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i> New Record
        </button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by patient name…" label="Search records" />
      <select class="form-select" v-model="patientFilter" aria-label="Filter by patient">
        <option value="">All Patients</option>
        <option v-for="p in patientOptions" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <LoadingState v-if="loading" text="Loading medical records…" :rows="6" />
      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Date</th><th>Title</th><th>Patient</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
            <tbody>
              <tr v-for="r in records" :key="r.id">
                <td data-label="Date">{{ formatDate(r.record_date) }}</td>
                <td data-label="Title"><span class="strong">{{ r.title }}</span></td>
                <td data-label="Patient">{{ r.patient?.name }}</td>
                <td data-label="Status"><span class="badge" :class="statusClass(r.status)">{{ r.status }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View record" @click="openView(r)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!records.length">
                <td colspan="5">
                  <EmptyState icon="bi bi-file-earmark-medical" title="No records found" message="No medical records match your filters." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ medical.pagination.total }} records</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="changePage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showForm" title="New Medical Record" size="lg">
      <form @submit.prevent="saveRecord" novalidate>
        <div class="form-group">
          <label class="form-label" for="r-patient">Patient</label>
          <select id="r-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
            <option value="">Select patient…</option>
            <option v-for="p in patientOptions" :key="p.id" :value="p.id">{{ p.name }} — {{ p.patient_number }}</option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-title">Title</label>
          <input id="r-title" class="form-control" :class="{ 'is-invalid': errors.title }" v-model="form.title" placeholder="e.g. Follow-up consultation" />
          <div v-if="errors.title" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.title }}</div>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-summary">Diagnosis summary</label>
          <textarea id="r-summary" class="form-control" rows="3" v-model="form.diagnosis_summary"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-symptoms">Symptoms</label>
          <textarea id="r-symptoms" class="form-control" rows="3" v-model="form.symptoms"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-plan">Treatment plan</label>
          <textarea id="r-plan" class="form-control" rows="3" v-model="form.treatment_plan"></textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="r-notes">Notes</label>
          <textarea id="r-notes" class="form-control" rows="2" v-model="form.notes"></textarea>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveRecord" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Record
        </button>
      </template>
    </AppModal>

    <AppModal v-model="showView" :title="viewing?.title || 'Medical Record'" size="lg">
      <LoadingState v-if="viewLoading" text="Loading record…" :rows="3" />
      <template v-else-if="viewing">
        <div class="view-grid">
          <div class="view-field"><span class="view-label">Patient</span><span class="view-value">{{ viewing.patient?.name }}</span></div>
          <div class="view-field"><span class="view-label">Doctor</span><span class="view-value">{{ viewing.doctor?.name }}</span></div>
          <div class="view-field"><span class="view-label">Date</span><span class="view-value">{{ formatDate(viewing.record_date) }}</span></div>
          <div class="view-field"><span class="view-label">Status</span><span class="view-value"><span class="badge" :class="statusClass(viewing.status)">{{ viewing.status }}</span></span></div>
        </div>
        <div class="view-section">
          <h4 class="view-section-title">Diagnosis summary</h4>
          <p class="view-text">{{ viewing.diagnosis_summary || '—' }}</p>
        </div>
        <div class="view-section">
          <h4 class="view-section-title">Symptoms</h4>
          <p class="view-text">{{ viewing.symptoms || '—' }}</p>
        </div>
        <div class="view-section">
          <h4 class="view-section-title">Treatment plan</h4>
          <p class="view-text">{{ viewing.treatment_plan || '—' }}</p>
        </div>
        <div v-if="viewing.notes" class="view-section">
          <h4 class="view-section-title">Notes</h4>
          <p class="view-text">{{ viewing.notes }}</p>
        </div>
        <div v-if="viewing.diagnoses?.length" class="view-section">
          <h4 class="view-section-title">Diagnoses</h4>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>Code</th><th>Name</th><th>Severity</th><th>Status</th></tr></thead>
              <tbody>
                <tr v-for="d in viewing.diagnoses" :key="d.id">
                  <td><span class="muted">{{ d.diagnosis_code || '—' }}</span></td>
                  <td>{{ d.diagnosis_name }}</td>
                  <td><span class="badge" :class="severityClass(d.severity)">{{ d.severity }}</span></td>
                  <td><span class="badge" :class="statusClass(d.status)">{{ d.status }}</span></td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <div v-if="viewing.prescriptions?.length" class="view-section">
          <h4 class="view-section-title">Prescriptions</h4>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>#</th><th>Date</th><th>Status</th><th class="text-right">Items</th></tr></thead>
              <tbody>
                <tr v-for="p in viewing.prescriptions" :key="p.id">
                  <td><span class="strong">{{ p.id }}</span></td>
                  <td>{{ formatDate(p.prescription_date) }}</td>
                  <td><span class="badge" :class="prescriptionStatusClass(p.status)">{{ p.status }}</span></td>
                  <td class="text-right">{{ p.items?.length || 0 }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </template>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView = false">Close</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { useMedicalStore } from '../../stores/medicalStore'
import { getPatients } from '../../services/doctorService'
import { formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppModal from '../../components/common/AppModal.vue'
import AppPagination from '../../components/common/AppPagination.vue'

const toast = useToast()
const medical = useMedicalStore()

const search = ref('')
const patientFilter = ref('')
const currentPage = ref(1)
const perPage = 12
const loading = ref(false)
const saving = ref(false)
const patientOptions = ref([])

const records = computed(() => medical.records)
const totalPages = computed(() => medical.pagination.last_page || 1)
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, medical.pagination.total || 0))
const hasActiveFilters = computed(() => Boolean(search.value || patientFilter.value))

const statusClass = (s) => ({ active: 'badge-success', completed: 'badge-info', cancelled: 'badge-danger', resolved: 'badge-success', pending: 'badge-warning' }[s] || 'badge-muted')
const severityClass = (s) => ({ mild: 'badge-success', moderate: 'badge-warning', severe: 'badge-danger', critical: 'badge-danger' }[s] || 'badge-muted')
const prescriptionStatusClass = (s) => ({ active: 'badge-success', completed: 'badge-info', cancelled: 'badge-danger' }[s] || 'badge-muted')

async function loadPatients() {
  try {
    const res = await getPatients({ per_page: 100 })
    const raw = res ?? {}
    const data = Array.isArray(raw.data) ? raw : raw.data ?? raw
    patientOptions.value = data.data || []
  } catch (e) {
    toast.error(e.message)
  }
}

async function load() {
  loading.value = true
  try {
    await medical.fetchRecords({
      search: search.value.trim() || undefined,
      patient_id: patientFilter.value || undefined,
      page: currentPage.value,
      per_page: perPage,
    })
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
}

watch([search, patientFilter], () => {
  currentPage.value = 1
  load()
})

function changePage(page) {
  currentPage.value = page
  load()
}

const resetFilters = () => {
  search.value = ''
  patientFilter.value = ''
  currentPage.value = 1
  load()
}

const showForm = ref(false)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  return { patient_id: '', title: '', diagnosis_summary: '', symptoms: '', treatment_plan: '', notes: '' }
}

function openForm() {
  form.value = blankForm()
  errors.value = {}
  showForm.value = true
}

async function saveRecord() {
  if (saving.value) return
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Please select a patient'
  if (!form.value.title.trim()) errs.title = 'Title is required'
  errors.value = errs
  if (Object.keys(errs).length) return
  saving.value = true
  try {
    await medical.addRecord({
      patient_id: form.value.patient_id,
      title: form.value.title.trim(),
      diagnosis_summary: form.value.diagnosis_summary || undefined,
      symptoms: form.value.symptoms || undefined,
      treatment_plan: form.value.treatment_plan || undefined,
      notes: form.value.notes || undefined,
    })
    toast.success('Medical record created')
    showForm.value = false
    await load()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const showView = ref(false)
const viewing = ref(null)
const viewLoading = ref(false)

async function openView(r) {
  viewing.value = null
  showView.value = true
  viewLoading.value = true
  try {
    viewing.value = await medical.fetchRecord(r.id)
  } catch (e) {
    toast.error(e.message)
    showView.value = false
  } finally {
    viewLoading.value = false
  }
}

onMounted(() => {
  load()
  loadPatients()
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

.view-section {
  margin-top: 1rem;
}

.view-section-title {
  margin: 0 0 0.45rem;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.view-text {
  margin: 0;
  font-size: 13.5px;
  color: var(--text-secondary);
  line-height: 1.55;
}
</style>
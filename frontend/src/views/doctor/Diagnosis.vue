<template>
  <div class="page">
    <PageHeader title="Diagnosis" subtitle="Record and manage patient diagnoses.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i> New Diagnosis
        </button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <select class="form-select" v-model="patientFilter" aria-label="Filter by patient">
        <option value="">All Patients</option>
        <option v-for="p in patientOptions" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
      <button v-if="patientFilter" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <LoadingState v-if="loading" text="Loading diagnoses…" :rows="6" />
      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Code</th><th>Diagnosis</th><th>Patient</th><th>Severity</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
            <tbody>
              <tr v-for="d in diagnoses" :key="d.id">
                <td data-label="Code"><span class="muted">{{ d.diagnosis_code || '—' }}</span></td>
                <td data-label="Diagnosis">
                  <span class="strong">{{ d.diagnosis_name }}</span>
                  <span v-if="d.description" class="muted description">{{ d.description }}</span>
                </td>
                <td data-label="Patient">{{ d.patient?.name }}</td>
                <td data-label="Severity"><span class="badge" :class="severityClass(d.severity)">{{ d.severity }}</span></td>
                <td data-label="Status"><span class="badge" :class="d.status === 'resolved' ? 'badge-info' : 'badge-warning'">{{ d.status }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-pencil" label="Edit diagnosis" @click="openForm(d)" />
                    <IconButton icon="bi bi-trash" label="Delete diagnosis" tone="danger" @click="openDelete(d)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!diagnoses.length">
                <td colspan="6">
                  <EmptyState icon="bi bi-clipboard2-pulse" title="No diagnoses found" message="No diagnoses match your filters." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ medical.pagination.total }} diagnoses</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="changePage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Diagnosis' : 'New Diagnosis'">
      <form @submit.prevent="save" novalidate>
        <div class="form-group">
          <label class="form-label" for="d-patient">Patient</label>
          <select id="d-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
            <option value="">Select patient…</option>
            <option v-for="p in patientOptions" :key="p.id" :value="p.id">{{ p.name }} — {{ p.patient_number }}</option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="d-code">Diagnosis code</label>
            <input id="d-code" class="form-control" v-model="form.diagnosis_code" placeholder="e.g. ICD-10 A09" />
          </div>
          <div class="form-group">
            <label class="form-label" for="d-name">Diagnosis name</label>
            <input id="d-name" class="form-control" :class="{ 'is-invalid': errors.diagnosis_name }" v-model="form.diagnosis_name" placeholder="e.g. Acute bronchitis" />
            <div v-if="errors.diagnosis_name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.diagnosis_name }}</div>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="d-desc">Description</label>
          <textarea id="d-desc" class="form-control" rows="3" v-model="form.description"></textarea>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="d-sev">Severity</label>
            <select id="d-sev" class="form-control form-select" v-model="form.severity">
              <option v-for="s in severities" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="d-status">Status</label>
            <select id="d-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in statuses" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Diagnosis' }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete diagnosis?"
      :message="`This will permanently remove the diagnosis: ${deleteTarget?.diagnosis_name || 'unknown'}.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { useMedicalStore } from '../../stores/medicalStore'
import { getPatients } from '../../services/doctorService'
import PageHeader from '../../components/common/PageHeader.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppModal from '../../components/common/AppModal.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const severities = ['mild', 'moderate', 'severe', 'critical']
const statuses = ['active', 'resolved']

const toast = useToast()
const medical = useMedicalStore()

const patientFilter = ref('')
const currentPage = ref(1)
const perPage = 12
const loading = ref(false)
const saving = ref(false)
const patientOptions = ref([])

const diagnoses = computed(() => medical.diagnoses)
const totalPages = computed(() => medical.pagination.last_page || 1)
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, medical.pagination.total || 0))

const severityClass = (s) => ({ mild: 'badge-success', moderate: 'badge-warning', severe: 'badge-danger', critical: 'badge-danger' }[s] || 'badge-muted')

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
    await medical.fetchDiagnoses({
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

watch(patientFilter, () => {
  currentPage.value = 1
  load()
})

function changePage(page) {
  currentPage.value = page
  load()
}

const resetFilters = () => {
  patientFilter.value = ''
  currentPage.value = 1
  load()
}

const showForm = ref(false)
const editing = ref(null)
const errors = ref({})
const form = ref(blankForm())

function blankForm() {
  return { patient_id: '', diagnosis_code: '', diagnosis_name: '', description: '', severity: 'mild', status: 'active' }
}

function openForm(d) {
  editing.value = d || null
  form.value = d
    ? {
        patient_id: d.patient_id,
        diagnosis_code: d.diagnosis_code || '',
        diagnosis_name: d.diagnosis_name,
        description: d.description || '',
        severity: d.severity || 'mild',
        status: d.status || 'active',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

async function save() {
  if (saving.value) return
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Please select a patient'
  if (!form.value.diagnosis_name.trim()) errs.diagnosis_name = 'Diagnosis name is required'
  errors.value = errs
  if (Object.keys(errs).length) return
  saving.value = true
  try {
    const payload = {
      patient_id: form.value.patient_id,
      diagnosis_code: form.value.diagnosis_code.trim() || undefined,
      diagnosis_name: form.value.diagnosis_name.trim(),
      description: form.value.description || undefined,
      severity: form.value.severity,
      status: form.value.status,
    }
    if (editing.value) {
      await medical.editDiagnosis(editing.value.id, payload)
      toast.success('Diagnosis updated')
    } else {
      await medical.addDiagnosis(payload)
      toast.success('Diagnosis added')
    }
    showForm.value = false
    await load()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
}

const showDelete = ref(false)
const deleteTarget = ref(null)

function openDelete(d) {
  deleteTarget.value = d
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await medical.removeDiagnosis(deleteTarget.value.id)
    toast.success('Diagnosis deleted')
    showDelete.value = false
    deleteTarget.value = null
    await load()
  } catch (e) {
    toast.error(e.message)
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

.description {
  display: block;
  margin-top: 0.2rem;
  font-size: 12.5px;
}
</style>
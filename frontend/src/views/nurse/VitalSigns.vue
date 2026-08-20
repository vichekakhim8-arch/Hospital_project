<template>
  <div class="page">
    <PageHeader title="Vital Signs" subtitle="Record and monitor patient vital signs.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          Record Vital Signs
        </button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search patient…" label="Search vitals" />
      <select class="form-select" v-model="patientFilter" aria-label="Filter by patient" @change="currentPage = 1">
        <option value="">All Patients</option>
        <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" text="Loading vital signs…" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Blood Pressure</th>
              <th>Heart Rate</th>
              <th>Temp</th>
              <th>SpO₂</th>
              <th>Recorded At</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="v in vitals" :key="v.id">
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ initials(v.patient?.name) }}</div>
                  <div>
                    <div class="name">{{ v.patient?.name || '—' }}</div>
                    <div class="meta">#{{ v.id }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Blood Pressure"><span class="strong">{{ v.blood_pressure || '—' }}</span></td>
              <td data-label="Heart Rate"><span class="muted">{{ v.heart_rate ? `${v.heart_rate} bpm` : '—' }}</span></td>
              <td data-label="Temp"><span class="muted">{{ v.temperature ? `${v.temperature}°C` : '—' }}</span></td>
              <td data-label="SpO₂"><span class="muted">{{ v.oxygen_saturation ? `${v.oxygen_saturation}%` : '—' }}</span></td>
              <td data-label="Recorded At"><span class="muted">{{ formatDateTime(v.recorded_at) }}</span></td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View record" @click="view(v)" />
                  <IconButton icon="bi bi-pencil" label="Edit record" @click="openForm(v)" />
                  <IconButton icon="bi bi-trash" label="Delete record" tone="danger" @click="openDelete(v)" />
                </div>
              </td>
            </tr>
            <tr v-if="vitals.length === 0">
              <td colspan="7">
                <EmptyState icon="bi bi-activity" title="No vital signs found" message="Try adjusting your search or filters.">
                  <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                </EmptyState>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} records</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit Vital Signs' : 'Record Vital Signs'">
      <form novalidate>
        <div class="form-group">
          <label class="form-label" for="v-patient">Patient</label>
          <select id="v-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
            <option value="" disabled>Select a patient…</option>
            <option v-for="p in patients" :key="p.id" :value="p.id">{{ p.name }}</option>
          </select>
          <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="v-bp">Blood pressure</label>
            <input id="v-bp" class="form-control" v-model="form.blood_pressure" placeholder="e.g. 120/80" />
          </div>
          <div class="form-group">
            <label class="form-label" for="v-hr">Heart rate (bpm)</label>
            <input id="v-hr" class="form-control" v-model="form.heart_rate" placeholder="e.g. 72" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="v-temp">Temperature (°C)</label>
            <input id="v-temp" class="form-control" type="number" min="20" max="50" step="0.1" v-model.number="form.temperature" placeholder="e.g. 36.8" />
          </div>
          <div class="form-group">
            <label class="form-label" for="v-rr">Respiratory rate</label>
            <input id="v-rr" class="form-control" v-model="form.respiratory_rate" placeholder="e.g. 16" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="v-spo2">Oxygen saturation (%)</label>
            <input id="v-spo2" class="form-control" type="number" min="0" max="100" v-model.number="form.oxygen_saturation" placeholder="e.g. 98" />
          </div>
          <div class="form-group">
            <label class="form-label" for="v-weight">Weight (kg)</label>
            <input id="v-weight" class="form-control" type="number" min="0" max="500" step="0.1" v-model.number="form.weight" placeholder="e.g. 65" />
          </div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="v-height">Height (cm)</label>
            <input id="v-height" class="form-control" type="number" min="0" max="300" v-model.number="form.height" placeholder="e.g. 170" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="v-notes">Notes</label>
          <textarea id="v-notes" class="form-control" v-model="form.notes" rows="2" placeholder="Optional notes"></textarea>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Record Vital Signs' }}
        </button>
      </template>
    </AppModal>

    <AppModal v-model="showView" :title="`Vital Signs — ${viewing?.patient?.name || ''}`">
      <div v-if="viewing" class="vital-detail">
        <div class="vital-grid">
          <div class="vital-cell">
            <span>Blood Pressure</span>
            <strong>{{ viewing.blood_pressure || '—' }}</strong>
          </div>
          <div class="vital-cell">
            <span>Heart Rate</span>
            <strong>{{ viewing.heart_rate ? `${viewing.heart_rate} bpm` : '—' }}</strong>
          </div>
          <div class="vital-cell">
            <span>Temperature</span>
            <strong>{{ viewing.temperature ? `${viewing.temperature}°C` : '—' }}</strong>
          </div>
          <div class="vital-cell">
            <span>Resp. Rate</span>
            <strong>{{ viewing.respiratory_rate || '—' }}</strong>
          </div>
          <div class="vital-cell">
            <span>SpO₂</span>
            <strong>{{ viewing.oxygen_saturation ? `${viewing.oxygen_saturation}%` : '—' }}</strong>
          </div>
          <div class="vital-cell">
            <span>Weight</span>
            <strong>{{ viewing.weight ? `${viewing.weight} kg` : '—' }}</strong>
          </div>
          <div class="vital-cell">
            <span>Height</span>
            <strong>{{ viewing.height ? `${viewing.height} cm` : '—' }}</strong>
          </div>
          <div class="vital-cell">
            <span>Recorded</span>
            <strong>{{ formatDateTime(viewing.recorded_at) }}</strong>
          </div>
        </div>
        <div v-if="viewing.notes" class="detail-row"><span>Notes</span><strong>{{ viewing.notes }}</strong></div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView = false">Close</button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete vital sign record?"
      message="This will permanently remove this record. This action cannot be undone."
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { nurseService } from '../../services/nurseService'
import { formatDateTime } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()

const search = ref('')
const patientFilter = ref('')
const currentPage = ref(1)
const loading = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showDelete = ref(false)
const editing = ref(null)
const viewing = ref(null)
const deleteTarget = ref(null)
const saving = ref(false)
const errors = ref({})

const patients = ref([])
const vitals = ref([])
const total = ref(0)
const lastPage = ref(1)
const perPage = ref(10)

const totalPages = computed(() => lastPage.value || 1)
const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * perPage.value + 1))
const end = computed(() => Math.min(currentPage.value * perPage.value, total.value))

const load = async () => {
  loading.value = true
  try {
    const res = await nurseService.getVitalSigns({
      page: currentPage.value,
      search: search.value || undefined,
      patient_id: patientFilter.value || undefined,
      per_page: 10,
    })
    vitals.value = res?.data?.data ?? []
    total.value = res?.data?.total ?? 0
    lastPage.value = res?.data?.last_page ?? 1
    perPage.value = res?.data?.per_page ?? 10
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
  return {
    patient_id: '',
    blood_pressure: '',
    heart_rate: '',
    temperature: null,
    respiratory_rate: '',
    oxygen_saturation: null,
    weight: null,
    height: null,
    notes: '',
  }
}

function openForm(v) {
  editing.value = v ? v.id : null
  form.value = v
    ? {
        patient_id: v.patient_id,
        blood_pressure: v.blood_pressure || '',
        heart_rate: v.heart_rate || '',
        temperature: v.temperature,
        respiratory_rate: v.respiratory_rate || '',
        oxygen_saturation: v.oxygen_saturation,
        weight: v.weight,
        height: v.height,
        notes: v.notes || '',
      }
    : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Select a patient'
  errors.value = errs
  return Object.keys(errs).length === 0
}

async function save() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  try {
    const payload = {
      patient_id: form.value.patient_id,
      blood_pressure: form.value.blood_pressure || undefined,
      heart_rate: form.value.heart_rate || undefined,
      temperature: form.value.temperature,
      respiratory_rate: form.value.respiratory_rate || undefined,
      oxygen_saturation: form.value.oxygen_saturation,
      weight: form.value.weight,
      height: form.value.height,
      notes: form.value.notes || undefined,
    }
    if (editing.value) {
      await nurseService.updateVitalSign(editing.value, payload)
      toast.success('Vital signs updated successfully')
    } else {
      await nurseService.createVitalSign(payload)
      toast.success('Vital signs recorded successfully')
    }
    showForm.value = false
    await load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

function view(v) {
  viewing.value = v
  showView.value = true
}

function openDelete(v) {
  deleteTarget.value = v
  showDelete.value = true
}

async function confirmDelete() {
  try {
    await nurseService.deleteVitalSign(deleteTarget.value.id)
    toast.success('Vital sign record deleted')
    showDelete.value = false
    deleteTarget.value = null
    await load()
  } catch (error) {
    toast.error(error.message)
  }
}

const hasActiveFilters = computed(() => Boolean(search.value || patientFilter.value))

const resetFilters = () => {
  search.value = ''
  patientFilter.value = ''
  currentPage.value = 1
}

const initials = (name) => (name || 'NA').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'NA'

onMounted(async () => {
  load()
  try {
    const res = await nurseService.getPatients({ per_page: 100 })
    patients.value = res?.data?.data ?? []
  } catch (error) {
    toast.error(error.message)
  }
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

.vital-detail {
  display: grid;
  gap: 1rem;
}

.vital-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.6rem;
}

.vital-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 0.7rem;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
}

.vital-cell span {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.vital-cell strong {
  font-size: 15px;
  color: var(--text-strong);
}

.detail-row {
  display: grid;
  grid-template-columns: 90px 1fr;
  gap: 0.75rem;
  align-items: center;
  font-size: 13.5px;
}

.detail-row span {
  color: var(--text-muted);
}
</style>
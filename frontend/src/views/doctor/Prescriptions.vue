<template>
  <div class="page">
    <PageHeader title="Prescriptions" subtitle="Write and manage patient prescriptions.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()">
          <i class="bi bi-plus-lg" aria-hidden="true"></i> New Prescription
        </button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <select class="form-select" v-model="statusFilter" aria-label="Filter by status">
        <option value="">All Statuses</option>
        <option v-for="s in rxStatuses" :key="s" :value="s">{{ s }}</option>
      </select>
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
      <LoadingState v-if="loading" text="Loading prescriptions…" :rows="6" />
      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>#</th><th>Date</th><th>Patient</th><th class="text-right">Items</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
            <tbody>
              <tr v-for="rx in prescriptions" :key="rx.id">
                <td data-label="#"><span class="strong">{{ rx.id }}</span></td>
                <td data-label="Date">{{ formatDate(rx.prescription_date) }}</td>
                <td data-label="Patient">{{ rx.patient?.name }}</td>
                <td data-label="Items" class="text-right">{{ rx.items?.length || 0 }}</td>
                <td data-label="Status">
                  <select class="form-control form-select status-select" :value="rx.status" :disabled="busy === rx.id" @change="changeStatus(rx, $event.target.value)">
                    <option v-for="s in rxStatuses" :key="s" :value="s">{{ s }}</option>
                  </select>
                </td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-eye" label="View prescription" @click="openView(rx)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!prescriptions.length">
                <td colspan="6">
                  <EmptyState icon="bi bi-prescription2" title="No prescriptions found" message="No prescriptions match your filters." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ medical.pagination.total }} prescriptions</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="changePage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showForm" title="New Prescription" size="lg">
      <form @submit.prevent="save" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="p-patient">Patient</label>
            <select id="p-patient" class="form-control form-select" :class="{ 'is-invalid': errors.patient_id }" v-model="form.patient_id">
              <option value="">Select patient…</option>
              <option v-for="p in patientOptions" :key="p.id" :value="p.id">{{ p.name }} — {{ p.patient_number }}</option>
            </select>
            <div v-if="errors.patient_id" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.patient_id }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="p-status">Status</label>
            <select id="p-status" class="form-control form-select" v-model="form.status">
              <option v-for="s in rxStatuses" :key="s" :value="s">{{ s }}</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="p-notes">Notes</label>
          <textarea id="p-notes" class="form-control" rows="2" v-model="form.notes"></textarea>
        </div>

        <div class="items-head">
          <span class="form-label">Medication items</span>
          <button type="button" class="btn btn-outline btn-sm" @click="addItem">
            <i class="bi bi-plus-lg" aria-hidden="true"></i> Add Item
          </button>
        </div>
        <div v-if="errors.items" class="invalid-feedback items-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.items }}</div>
        <div v-for="(item, i) in form.items" :key="i" class="rx-item">
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" :for="`it-name-${i}`">Medicine</label>
              <input :id="`it-name-${i}`" class="form-control" v-model="item.medicine_name" placeholder="e.g. Amoxicillin 500mg" />
            </div>
            <div class="form-group">
              <label class="form-label" :for="`it-qty-${i}`">Quantity</label>
              <input :id="`it-qty-${i}`" class="form-control" type="number" min="1" v-model.number="item.quantity" />
            </div>
          </div>
          <div class="grid grid-3">
            <div class="form-group">
              <label class="form-label" :for="`it-dose-${i}`">Dosage</label>
              <input :id="`it-dose-${i}`" class="form-control" v-model="item.dosage" placeholder="e.g. 1 tablet" />
            </div>
            <div class="form-group">
              <label class="form-label" :for="`it-freq-${i}`">Frequency</label>
              <input :id="`it-freq-${i}`" class="form-control" v-model="item.frequency" placeholder="e.g. 3x daily" />
            </div>
            <div class="form-group">
              <label class="form-label" :for="`it-dur-${i}`">Duration</label>
              <input :id="`it-dur-${i}`" class="form-control" v-model="item.duration" placeholder="e.g. 7 days" />
            </div>
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" :for="`it-inst-${i}`">Instructions</label>
              <input :id="`it-inst-${i}`" class="form-control" v-model="item.instructions" placeholder="e.g. Take after meals" />
            </div>
            <div class="form-group item-remove">
              <button type="button" class="btn btn-outline btn-sm" :disabled="form.items.length <= 1" @click="removeItem(i)">
                <i class="bi bi-trash" aria-hidden="true"></i> Remove
              </button>
            </div>
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Prescription
        </button>
      </template>
    </AppModal>

    <AppModal v-model="showView" :title="`Prescription #${viewing?.id || ''}`" size="lg">
      <LoadingState v-if="viewLoading" text="Loading prescription…" :rows="3" />
      <template v-else-if="viewing">
        <div class="view-grid">
          <div class="view-field"><span class="view-label">Patient</span><span class="view-value">{{ viewing.patient?.name }}</span></div>
          <div class="view-field"><span class="view-label">Doctor</span><span class="view-value">{{ viewing.doctor?.name }}</span></div>
          <div class="view-field"><span class="view-label">Date</span><span class="view-value">{{ formatDate(viewing.prescription_date) }}</span></div>
          <div class="view-field"><span class="view-label">Status</span><span class="view-value"><span class="badge" :class="statusClass(viewing.status)">{{ viewing.status }}</span></span></div>
        </div>
        <p v-if="viewing.notes" class="view-text">{{ viewing.notes }}</p>
        <h4 class="view-section-title">Items</h4>
        <div class="table-wrap">
          <table class="data-table">
            <thead><tr><th>Medicine</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th class="text-right">Qty</th></tr></thead>
            <tbody>
              <tr v-for="it in viewing.items" :key="it.id">
                <td>
                  <span class="strong">{{ it.medicine_name }}</span>
                  <span v-if="it.instructions" class="muted instructions">{{ it.instructions }}</span>
                </td>
                <td>{{ it.dosage || '—' }}</td>
                <td>{{ it.frequency || '—' }}</td>
                <td>{{ it.duration || '—' }}</td>
                <td class="text-right">{{ it.quantity ?? '—' }}</td>
              </tr>
              <tr v-if="!viewing.items?.length">
                <td colspan="5"><EmptyState icon="bi bi-prescription2" title="No items" message="This prescription has no items." /></td>
              </tr>
            </tbody>
          </table>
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
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppModal from '../../components/common/AppModal.vue'
import AppPagination from '../../components/common/AppPagination.vue'

const rxStatuses = ['active', 'completed', 'cancelled']

const toast = useToast()
const medical = useMedicalStore()

const statusFilter = ref('')
const patientFilter = ref('')
const currentPage = ref(1)
const perPage = 12
const loading = ref(false)
const saving = ref(false)
const busy = ref(null)
const patientOptions = ref([])

const prescriptions = computed(() => medical.prescriptions)
const totalPages = computed(() => medical.pagination.last_page || 1)
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, medical.pagination.total || 0))
const hasActiveFilters = computed(() => Boolean(statusFilter.value || patientFilter.value))

const statusClass = (s) => ({ active: 'badge-success', completed: 'badge-info', cancelled: 'badge-danger' }[s] || 'badge-muted')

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
    await medical.fetchPrescriptions({
      status: statusFilter.value || undefined,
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

watch([statusFilter, patientFilter], () => {
  currentPage.value = 1
  load()
})

function changePage(page) {
  currentPage.value = page
  load()
}

const resetFilters = () => {
  statusFilter.value = ''
  patientFilter.value = ''
  currentPage.value = 1
  load()
}

async function changeStatus(rx, status) {
  if (status === rx.status) return
  busy.value = rx.id
  try {
    await medical.editPrescription(rx.id, { status })
    toast.success(`Prescription ${rx.id} marked ${status}`)
    await load()
  } catch (e) {
    toast.error(e.message)
  } finally {
    busy.value = null
  }
}

const showForm = ref(false)
const errors = ref({})
const form = ref(blankForm())

function blankItem() {
  return { medicine_name: '', quantity: 1, dosage: '', frequency: '', duration: '', instructions: '' }
}

function blankForm() {
  return { patient_id: '', status: 'active', notes: '', items: [blankItem()] }
}

function openForm() {
  form.value = blankForm()
  errors.value = {}
  showForm.value = true
}

function addItem() {
  form.value.items.push(blankItem())
}

function removeItem(i) {
  if (form.value.items.length <= 1) return
  form.value.items.splice(i, 1)
}

async function save() {
  if (saving.value) return
  const errs = {}
  if (!form.value.patient_id) errs.patient_id = 'Please select a patient'
  if (!form.value.items.length) errs.items = 'Add at least one medication item'
  if (form.value.items.some((it) => !it.medicine_name.trim())) errs.items = 'Each item needs a medicine name'
  errors.value = errs
  if (Object.keys(errs).length) return
  saving.value = true
  try {
    await medical.addPrescription({
      patient_id: form.value.patient_id,
      status: form.value.status,
      notes: form.value.notes || undefined,
      items: form.value.items.map((it) => ({
        medicine_name: it.medicine_name.trim(),
        quantity: it.quantity || undefined,
        dosage: it.dosage || undefined,
        frequency: it.frequency || undefined,
        duration: it.duration || undefined,
        instructions: it.instructions || undefined,
      })),
    })
    toast.success('Prescription created')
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

async function openView(rx) {
  viewing.value = null
  showView.value = true
  viewLoading.value = true
  try {
    viewing.value = await medical.fetchPrescription(rx.id)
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

.status-select {
  width: 140px;
}

.items-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.4rem;
}

.items-error {
  margin-bottom: 0.6rem;
}

.rx-item {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0.8rem 0.9rem 0.1rem;
  margin-bottom: 0.75rem;
  background: var(--surface);
}

.item-remove {
  display: flex;
  align-items: flex-end;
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

.view-text {
  margin: 0.9rem 0;
  font-size: 13.5px;
  color: var(--text-secondary);
  line-height: 1.55;
}

.view-section-title {
  margin: 0 0 0.45rem;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
}

.instructions {
  display: block;
  margin-top: 0.2rem;
  font-size: 12.5px;
}
</style>
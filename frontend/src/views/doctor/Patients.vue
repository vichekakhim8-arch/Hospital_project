<template>
  <div class="page">
    <PageHeader title="Patients" subtitle="Patients under your care." />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search by name, phone or patient number…" label="Search patients" />
      <button v-if="search" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Search
      </button>
    </div>

    <div class="card">
      <LoadingState v-if="loading" text="Loading patients…" :rows="6" />
      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Patient</th><th>Patient #</th><th>Phone</th><th>Gender</th><th>Blood Type</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
            <tbody>
              <tr v-for="p in patients" :key="p.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ getInitials(p.name) }}</div>
                    <div class="name">{{ p.name }}</div>
                  </div>
                </td>
                <td data-label="Patient #"><span class="muted">{{ p.patient_number }}</span></td>
                <td data-label="Phone">{{ p.phone || '—' }}</td>
                <td data-label="Gender">{{ p.gender || '—' }}</td>
                <td data-label="Blood Type"><span class="badge badge-muted">{{ p.blood_type || '—' }}</span></td>
                <td data-label="Status"><span class="badge" :class="p.status === 'active' ? 'badge-success' : 'badge-muted'">{{ p.status }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <IconButton icon="bi bi-file-earmark-medical" label="View medical records" @click="openRecords(p)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!patients.length">
                <td colspan="7">
                  <EmptyState icon="bi bi-people" title="No patients found" message="No patients match your search." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ pagination.total }} patients</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="changePage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showRecords" :title="`Records — ${recordsPatient?.name || ''}`" size="lg">
      <LoadingState v-if="recordsLoading" text="Loading records…" :rows="3" />
      <template v-else>
        <div v-if="patientRecords.length" class="record-list">
          <div v-for="r in patientRecords" :key="r.id" class="record-item card">
            <div class="record-head">
              <span class="strong">{{ r.title }}</span>
              <span class="badge" :class="recordStatusClass(r.status)">{{ r.status }}</span>
            </div>
            <div class="record-meta">
              <span><i class="bi bi-calendar3" aria-hidden="true"></i> {{ formatDate(r.record_date) }}</span>
              <span v-if="r.doctor"><i class="bi bi-person-badge" aria-hidden="true"></i> {{ r.doctor.name }}</span>
            </div>
            <p v-if="r.diagnosis_summary" class="record-text">{{ r.diagnosis_summary }}</p>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-file-earmark-medical" title="No records" message="This patient has no medical records." />
      </template>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showRecords = false">Close</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { getPatients } from '../../services/doctorService'
import { useMedicalStore } from '../../stores/medicalStore'
import { formatDate, getInitials } from '../../utils/formatters'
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
const currentPage = ref(1)
const perPage = 12
const loading = ref(false)
const patients = ref([])
const pagination = ref({ current_page: 1, last_page: 1, per_page: perPage, total: 0 })

const totalPages = computed(() => pagination.value.last_page || 1)
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, pagination.value.total || 0))

const recordStatusClass = (s) => ({ active: 'badge-success', completed: 'badge-info', cancelled: 'badge-danger', pending: 'badge-warning' }[s] || 'badge-muted')

async function load() {
  loading.value = true
  try {
    const res = await getPatients({ search: search.value.trim() || undefined, page: currentPage.value, per_page: perPage })
    const raw = res ?? {}
    const data = Array.isArray(raw.data) ? raw : raw.data ?? raw
    patients.value = data.data || []
    pagination.value = {
      current_page: data.current_page || 1,
      last_page: data.last_page || 1,
      per_page: data.per_page || perPage,
      total: data.total || 0,
    }
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
}

watch(search, () => {
  currentPage.value = 1
  load()
})

function changePage(page) {
  currentPage.value = page
  load()
}

const resetFilters = () => {
  search.value = ''
  currentPage.value = 1
  load()
}

const showRecords = ref(false)
const recordsPatient = ref(null)
const patientRecords = ref([])
const recordsLoading = ref(false)

async function openRecords(p) {
  recordsPatient.value = p
  patientRecords.value = []
  showRecords.value = true
  recordsLoading.value = true
  try {
    await medical.fetchRecords({ patient_id: p.id, per_page: 50 })
    patientRecords.value = medical.records
  } catch (e) {
    toast.error(e.message)
  } finally {
    recordsLoading.value = false
  }
}

onMounted(load)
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

.record-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.record-item {
  padding: 0.9rem 1rem;
}

.record-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.record-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.45rem;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.record-meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.record-text {
  margin: 0.55rem 0 0;
  font-size: 13px;
  color: var(--text-secondary);
  line-height: 1.5;
}
</style>
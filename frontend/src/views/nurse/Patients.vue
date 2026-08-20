<template>
  <div class="page">
    <PageHeader title="Patients" subtitle="Patients under your care." />

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search name, phone or ID…" label="Search patients" />
      <select class="form-select" v-model="genderFilter" aria-label="Filter by gender" @change="currentPage = 1">
        <option value="">All Genders</option>
        <option value="male">Male</option>
        <option value="female">Female</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" text="Loading patients…" />
      <div v-else class="table-wrap">
        <table class="data-table responsive">
          <thead>
            <tr>
              <th>Patient</th>
              <th>Patient No.</th>
              <th>Gender</th>
              <th>Phone</th>
              <th>Blood Type</th>
              <th>Status</th>
              <th class="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="p in patients" :key="p.id">
              <td data-label="Patient">
                <div class="cell-user">
                  <div class="avatar sm">{{ initials(p.name) }}</div>
                  <div>
                    <div class="name">{{ p.name }}</div>
                    <div class="meta">{{ formatAge(p.date_of_birth) }}</div>
                  </div>
                </div>
              </td>
              <td data-label="Patient No."><span class="muted">{{ p.patient_number || `#${p.id}` }}</span></td>
              <td data-label="Gender">{{ p.gender || '—' }}</td>
              <td data-label="Phone"><span class="muted">{{ p.phone || '—' }}</span></td>
              <td data-label="Blood Type"><span class="badge badge-primary">{{ p.blood_type || '—' }}</span></td>
              <td data-label="Status">
                <span class="badge" :class="p.status === 'active' ? 'badge-success' : 'badge-muted'">{{ p.status === 'active' ? 'Active' : p.status || '—' }}</span>
              </td>
              <td data-label="Actions">
                <div class="row-actions justify-end">
                  <IconButton icon="bi bi-eye" label="View patient" @click="view(p)" />
                </div>
              </td>
            </tr>
            <tr v-if="patients.length === 0">
              <td colspan="7">
                <EmptyState icon="bi bi-people" title="No patients found" message="Try adjusting your search or filters.">
                  <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
                </EmptyState>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
        <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} patients</span>
        <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
      </div>
    </div>

    <AppModal v-model="showView" :title="`Patient — ${viewing?.name || ''}`">
      <div v-if="viewing" class="patient-detail">
        <div class="detail-row"><span>Patient No.</span><strong>{{ viewing.patient_number || `#${viewing.id}` }}</strong></div>
        <div class="detail-row"><span>Gender</span><strong>{{ viewing.gender || '—' }}</strong></div>
        <div class="detail-row"><span>Date of Birth</span><strong>{{ viewing.date_of_birth ? formatDate(viewing.date_of_birth) : '—' }}</strong></div>
        <div class="detail-row"><span>Phone</span><strong>{{ viewing.phone || '—' }}</strong></div>
        <div class="detail-row"><span>Email</span><strong>{{ viewing.email || '—' }}</strong></div>
        <div class="detail-row"><span>Blood Type</span><strong>{{ viewing.blood_type || '—' }}</strong></div>
        <div class="detail-row"><span>Address</span><strong>{{ viewing.address || '—' }}</strong></div>
        <div class="detail-row"><span>Allergies</span><strong>{{ viewing.allergies || 'None' }}</strong></div>
        <div class="detail-row"><span>Status</span><span class="badge" :class="viewing.status === 'active' ? 'badge-success' : 'badge-muted'">{{ viewing.status }}</span></div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showView = false">Close</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { nurseService } from '../../services/nurseService'
import { formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'

const toast = useToast()

const search = ref('')
const genderFilter = ref('')
const currentPage = ref(1)
const loading = ref(false)
const showView = ref(false)
const viewing = ref(null)

const patients = ref([])
const total = ref(0)
const lastPage = ref(1)
const perPage = ref(10)

const totalPages = computed(() => lastPage.value || 1)
const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * perPage.value + 1))
const end = computed(() => Math.min(currentPage.value * perPage.value, total.value))

const load = async () => {
  loading.value = true
  try {
    const res = await nurseService.getPatients({
      page: currentPage.value,
      search: search.value || undefined,
      gender: genderFilter.value || undefined,
      per_page: 10,
    })
    patients.value = res?.data?.data ?? []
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

function view(p) {
  viewing.value = p
  showView.value = true
}

const hasActiveFilters = computed(() => Boolean(search.value || genderFilter.value))

const resetFilters = () => {
  search.value = ''
  genderFilter.value = ''
  currentPage.value = 1
}

const formatAge = (dob) => {
  if (!dob) return ''
  const d = new Date(dob)
  if (isNaN(d)) return ''
  const age = Math.floor((Date.now() - d.getTime()) / (365.25 * 24 * 3600 * 1000))
  return `${age} yrs`
}

const initials = (name) => (name || 'NA').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'NA'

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

.patient-detail {
  display: grid;
  gap: 0.75rem;
}

.detail-row {
  display: grid;
  grid-template-columns: 130px 1fr;
  align-items: center;
  gap: 0.75rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--border);
  font-size: 13.5px;
}

.detail-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.detail-row span {
  color: var(--text-muted);
}

.detail-row strong {
  color: var(--text-strong);
}
</style>
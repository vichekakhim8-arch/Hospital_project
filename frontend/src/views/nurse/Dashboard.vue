<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-primary" type="button" @click="router.push('/nurse/vital-signs')">
          <i class="bi bi-activity" aria-hidden="true"></i>
          Record Vital Signs
        </button>
      </template>
    </DashboardHeader>

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="nurse-dashboard-view"
    />

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="nurse-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
    />

    <div class="split-2">
      <div class="card">
        <div class="card-head">
          <div><h3>Patients in Care</h3><div class="sub">Latest registered patients</div></div>
          <router-link to="/nurse/patients" class="btn btn-ghost btn-sm">View all</router-link>
        </div>
        <LoadingState v-if="loading" text="Loading patients…" />
        <div v-else-if="patients.length" class="stack-list">
          <div class="stack-item" v-for="p in patients" :key="p.id">
            <div class="stack-user">
              <div class="avatar sm">{{ initials(p.name) }}</div>
              <div>
                <strong>{{ p.name }}</strong>
                <small>{{ p.patient_number || `#${p.id}` }} · {{ p.gender || '—' }}</small>
              </div>
            </div>
            <div class="amount-block">
              <span class="badge" :class="p.status === 'active' ? 'badge-success' : 'badge-muted'">{{ p.status === 'active' ? 'Active' : p.status }}</span>
            </div>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-people" title="No patients yet" message="Registered patients will appear here." />
      </div>

      <div class="card">
        <div class="card-head">
          <div><h3>Recent Vital Signs</h3><div class="sub">Latest recorded vitals</div></div>
          <router-link to="/nurse/vital-signs" class="btn btn-ghost btn-sm">View all</router-link>
        </div>
        <LoadingState v-if="loading" text="Loading vitals…" />
        <div v-else-if="vitals.length" class="stack-list">
          <div class="stack-item" v-for="v in vitals" :key="v.id">
            <div class="stack-user">
              <div class="avatar sm">{{ initials(v.patient?.name) }}</div>
              <div>
                <strong>{{ v.patient?.name || '—' }}</strong>
                <small>{{ formatDateTime(v.recorded_at) }}</small>
              </div>
            </div>
            <div class="amount-block">
              <span>{{ v.blood_pressure || '—' }} mmHg</span>
              <small>BP · HR {{ v.heart_rate || '—' }}</small>
            </div>
          </div>
        </div>
        <EmptyState v-else icon="bi bi-activity" title="No vitals yet" message="Recorded vital signs will appear here." />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel, formatDateTime } from '../../utils/formatters'
import { nurseService } from '../../services/nurseService'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const router = useRouter()
const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Your nursing overview — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const loading = ref(false)
const patients = ref([])
const vitals = ref([])
const totalPatients = ref(0)
const todayVitals = ref(0)
const totalVitals = ref(0)

const metricCards = computed(() => [
  { id: 'patients-in-care', label: 'Patients in Care', value: totalPatients.value, icon: 'bi bi-people-fill', color: 'var(--primary)', group: 'Ward' },
  { id: 'vital-checks-today', label: 'Vital Checks Today', value: todayVitals.value, icon: 'bi bi-activity', color: 'var(--success)', group: 'Vitals' },
  { id: 'total-vitals', label: 'Total Vital Records', value: totalVitals.value, icon: 'bi bi-clipboard2-pulse', color: 'var(--purple)', group: 'Vitals' },
  { id: 'medical-records', label: 'Medical Records', value: medicalRecords.value, icon: 'bi bi-journal-medical', color: 'var(--warning)', group: 'Ward' },
])

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards.value : metricCards.value.filter((card) => card.group === activeCategory.value)
)

const medicalRecords = ref(0)

const load = async () => {
  loading.value = true
  try {
    const today = new Date().toISOString().slice(0, 10)
    const [patientsRes, vitalsRes, recordsRes] = await Promise.all([
      nurseService.getPatients({ per_page: 6 }),
      nurseService.getVitalSigns({ per_page: 100 }),
      nurseService.getMedicalRecords({ per_page: 1 }),
    ])
    patients.value = patientsRes?.data?.data ?? []
    totalPatients.value = patientsRes?.data?.total ?? 0
    vitals.value = (vitalsRes?.data?.data ?? []).slice(0, 6)
    totalVitals.value = vitalsRes?.data?.total ?? 0
    todayVitals.value = (vitalsRes?.data?.data ?? []).filter((v) => String(v.recorded_at).startsWith(today)).length
    medicalRecords.value = recordsRes?.data?.total ?? 0
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

const initials = (name) => (name || 'NA').split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase() || 'NA'

onMounted(load)
</script>

<style scoped>
.stack-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1rem 1.25rem 1.25rem;
}

.stack-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.6rem 0.7rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface-2);
}

.stack-user {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.stack-user strong {
  display: block;
  font-size: 13.5px;
  color: var(--text-strong);
}

.stack-user small,
.amount-block small {
  color: var(--text-muted);
  font-size: 11.5px;
}

.amount-block {
  text-align: right;
}
</style>
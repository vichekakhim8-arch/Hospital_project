<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="toast.info('Your schedule will be available here soon');">
          <i class="bi bi-calendar3" aria-hidden="true"></i>
          My Schedule
        </button>
        <button class="btn btn-primary" type="button" @click="toast.info('Appointment booking will be available here soon');">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          New Appointment
        </button>
      </template>
    </DashboardHeader>

    <DashboardToolbar
      v-model:search="searchQuery"
      v-model:category="activeCategory"
      :categories="categories"
      v-model:view="gridView"
      view-storage-key="doctor-dashboard-view"
    />

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="doctor-dashboard-card-order"
      :view="gridView"
      :search="searchQuery"
    />

    <div class="card card-pad">
      <EmptyState
        icon="bi bi-clipboard2-pulse"
        title="Clinical dashboard is being prepared"
        message="Patient appointments, diagnosis tools, medical records and prescriptions will appear here once your module is connected."
      />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DashboardToolbar from '../../components/common/DashboardToolbar.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Your clinical overview — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const metricCards = [
  { id: 'appointments-today', label: 'Appointments Today', value: '—', icon: 'bi bi-calendar-check', color: 'var(--primary)', group: 'Clinical' },
  { id: 'patients', label: 'Patients', value: '—', icon: 'bi bi-people-fill', color: 'var(--success)', group: 'Clinical' },
  { id: 'pending-prescriptions', label: 'Pending Prescriptions', value: '—', icon: 'bi bi-prescription2', color: 'var(--warning)', group: 'Prescriptions' },
  { id: 'lab-requests', label: 'Lab Requests', value: '—', icon: 'bi bi-flask', color: 'var(--purple)', group: 'Laboratory' },
]

const categories = computed(() => ['All', ...new Set(metricCards.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards : metricCards.filter((card) => card.group === activeCategory.value)
)
</script>
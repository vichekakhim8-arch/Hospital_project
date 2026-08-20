<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-primary" type="button" @click="toast.info('Booking will be available here soon');">
          <i class="bi bi-calendar-plus" aria-hidden="true"></i>
          Book Appointment
        </button>
      </template>
    </DashboardHeader>

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="patient-dashboard-card-order"
    />

    <div class="card card-pad">
      <EmptyState
        icon="bi bi-person-heart"
        title="Patient portal is being prepared"
        message="Your appointments, bills, prescriptions and lab results will appear here once your account is connected."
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
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Welcome to your patient portal â€” ${getTodayLabel()}`)

const selectedRange = ref('This Month')

/* â”€â”€ Toolbar state (search / category / view) â”€â”€ */
const searchQuery = ref('')
const activeCategory = ref('All')

const metricCards = [
  { id: 'upcoming-appointments', label: 'Upcoming Appointments', value: 'â€”', icon: 'bi bi-calendar-check', color: 'var(--primary)', group: 'Appointments' },
  { id: 'pending-bills', label: 'Pending Bills', value: 'â€”', icon: 'bi bi-receipt', color: 'var(--warning)', group: 'Billing' },
  { id: 'prescriptions', label: 'Prescriptions', value: 'â€”', icon: 'bi bi-prescription2', color: 'var(--success)', group: 'Medication' },
  { id: 'lab-results', label: 'Lab Results', value: 'â€”', icon: 'bi bi-flask', color: 'var(--teal)', group: 'Laboratory' },
]

const categories = computed(() => ['All', ...new Set(metricCards.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards : metricCards.filter((card) => card.group === activeCategory.value)
)
</script>
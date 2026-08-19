<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-primary" type="button" @click="toast.info('Vital signs module will be available here soon');">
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

    <div class="card card-pad">
      <EmptyState
        icon="bi bi-clipboard2-pulse"
        title="Nursing dashboard is being prepared"
        message="Patient lists, vital signs and ward tasks will appear here once your module is connected."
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
const subtitle = computed(() => `Your nursing overview — ${getTodayLabel()}`)

const selectedRange = ref('This Week')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')
const gridView = ref('grid')

const metricCards = [
  { id: 'patients-in-care', label: 'Patients in Care', value: '—', icon: 'bi bi-people-fill', color: 'var(--primary)', group: 'Ward' },
  { id: 'pending-tasks', label: 'Pending Tasks', value: '—', icon: 'bi bi-list-check', color: 'var(--warning)', group: 'Ward' },
  { id: 'vital-checks-today', label: 'Vital Checks Today', value: '—', icon: 'bi bi-activity', color: 'var(--success)', group: 'Vitals' },
  { id: 'bed-occupancy', label: 'Bed Occupancy', value: '—', icon: 'bi bi-hospital', color: 'var(--purple)', group: 'Ward' },
]

const categories = computed(() => ['All', ...new Set(metricCards.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards : metricCards.filter((card) => card.group === activeCategory.value)
)
</script>
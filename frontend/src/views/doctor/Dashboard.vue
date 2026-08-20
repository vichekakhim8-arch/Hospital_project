<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #center>
        <TimeRangeFilter v-model="selectedRange" />
      </template>
      <template #actions>
        <button class="btn btn-outline" type="button" @click="toast.info(t('doctor.dashboard.toast.schedule'));">
          <i class="bi bi-calendar3" aria-hidden="true"></i>
          {{ t('doctor.dashboard.actions.mySchedule') }}
        </button>
        <button class="btn btn-primary" type="button" @click="toast.info(t('doctor.dashboard.toast.booking'));">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          {{ t('doctor.dashboard.actions.newAppointment') }}
        </button>
      </template>
    </DashboardHeader>

    <DraggableStatGrid
      :cards="filteredCards"
      storage-key="doctor-dashboard-card-order"
    />

    <div class="card card-pad">
      <EmptyState
        icon="bi bi-clipboard2-pulse"
        :title="t('doctor.dashboard.empty.title')"
        :message="t('doctor.dashboard.empty.message')"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../../stores/authStore'
import { getGreeting, getTodayLabel } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import TimeRangeFilter from '../../components/common/TimeRangeFilter.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const { t } = useI18n()
const toast = useToast()
const auth = useAuthStore()

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => t('doctor.dashboard.subtitle', { today: getTodayLabel() }))

const selectedRange = ref('This Month')

/* ── Toolbar state (search / category / view) ── */
const searchQuery = ref('')
const activeCategory = ref('All')

const metricCards = computed(() => [
  { id: 'appointments-today', label: t('doctor.dashboard.cards.appointmentsToday'), value: '—', icon: 'bi bi-calendar-check', color: 'var(--primary)', group: 'Clinical' },
  { id: 'patients', label: t('doctor.dashboard.cards.patients'), value: '—', icon: 'bi bi-people-fill', color: 'var(--success)', group: 'Clinical' },
  { id: 'pending-prescriptions', label: t('doctor.dashboard.cards.pendingPrescriptions'), value: '—', icon: 'bi bi-prescription2', color: 'var(--warning)', group: 'Prescriptions' },
  { id: 'lab-requests', label: t('doctor.dashboard.cards.labRequests'), value: '—', icon: 'bi bi-flask', color: 'var(--teal)', group: 'Laboratory' },
])

const categories = computed(() => ['All', ...new Set(metricCards.value.map((card) => card.group))])
const filteredCards = computed(() =>
  activeCategory.value === 'All' ? metricCards.value : metricCards.value.filter((card) => card.group === activeCategory.value)
)
</script>
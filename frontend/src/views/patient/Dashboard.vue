<template>
  <div class="page">
    <DashboardHeader :title="greeting" :subtitle="subtitle">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="router.push('/patient/book-appointment')">
          <i class="bi bi-calendar-plus" aria-hidden="true"></i>
          Book Appointment
        </button>
      </template>
    </DashboardHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="patient-dashboard-card-order" />

    <div class="split-2">
      <div class="card">
        <div class="card-head">
          <h3><i class="bi bi-calendar-check" aria-hidden="true"></i> Next Appointment</h3>
          <RouterLink to="/patient/appointments" class="btn btn-outline btn-sm">
            View All <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
        <div class="card-pad">
          <LoadingState v-if="loading" text="Loading appointments…" :rows="2" />
          <template v-else-if="nextAppointment">
            <div class="next-appt">
              <div class="avatar lg ring">{{ getInitials(nextAppointment.doctor?.name) }}</div>
              <div class="next-appt-body">
                <div class="next-appt-name">{{ nextAppointment.doctor?.name || 'Doctor' }}</div>
                <div class="next-appt-meta">
                  <span><i class="bi bi-briefcase" aria-hidden="true"></i>{{ nextAppointment.doctor?.specialization || 'General' }}</span>
                  <span><i class="bi bi-calendar3" aria-hidden="true"></i>{{ formatDate(nextAppointment.appointment_date) }}</span>
                  <span><i class="bi bi-clock" aria-hidden="true"></i>{{ nextAppointment.appointment_time || '—' }}</span>
                </div>
              </div>
              <span class="badge" :class="statusBadge(nextAppointment.status)">{{ nextAppointment.status }}</span>
            </div>
          </template>
          <EmptyState v-else icon="bi bi-calendar-x" title="No upcoming appointments" message="You have no future appointments scheduled.">
            <RouterLink to="/patient/book-appointment" class="btn btn-primary btn-sm">
              <i class="bi bi-calendar-plus" aria-hidden="true"></i>
              Book Appointment
            </RouterLink>
          </EmptyState>
        </div>
      </div>

      <div class="card">
        <div class="card-head">
          <h3><i class="bi bi-clock-history" aria-hidden="true"></i> Today's Queue</h3>
          <RouterLink to="/patient/queue" class="btn btn-outline btn-sm">Queue Details</RouterLink>
        </div>
        <div class="card-pad">
          <LoadingState v-if="loadingQueue" text="Checking your queue…" :rows="2" />
          <template v-else-if="activeQueue.length">
            <div class="queue-ticket">
              <div class="queue-number">{{ activeQueue[0].queue_number }}</div>
              <div class="queue-label">Your queue number</div>
              <div class="queue-meta">
                <span class="badge" :class="queueBadge(activeQueue[0].status)">{{ activeQueue[0].status }}</span>
                <span><i class="bi bi-person-badge" aria-hidden="true"></i>{{ activeQueue[0].doctor?.name || 'Doctor' }}</span>
                <span><i class="bi bi-clock" aria-hidden="true"></i>{{ formatDateTime(activeQueue[0].created_at) }}</span>
              </div>
            </div>
          </template>
          <EmptyState v-else icon="bi bi-clock" title="No active queue tickets" message="When your number is called, your queue ticket will appear here." />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import { useAuthStore } from '../../stores/authStore'
import {
  getMyAppointments,
  getMyBilling,
  getMyPrescriptions,
  getMyLabResults,
  getMyQueue,
} from '../../services/patientService'
import { getGreeting, getTodayLabel, formatDate, formatDateTime, formatCurrency, getInitials } from '../../utils/formatters'
import DashboardHeader from '../../components/common/DashboardHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const router = useRouter()
const toast = useToast()
const auth = useAuthStore()

const loading = ref(false)
const loadingQueue = ref(false)
const appointments = ref([])
const queue = ref([])
const upcomingCount = ref(0)
const outstanding = ref(0)
const prescriptionsCount = ref(0)
const labResultsCount = ref(0)

const greeting = computed(() => getGreeting(auth.user?.name))
const subtitle = computed(() => `Welcome to your patient portal — ${getTodayLabel()}`)

const activeQueue = computed(() => queue.value.filter((q) => ['waiting', 'called', 'in_service'].includes(q.status)))

const metricCards = computed(() => [
  { id: 'upcoming-appointments', label: 'Upcoming Appointments', value: upcomingCount.value, icon: 'bi bi-calendar-check', color: 'var(--primary)', group: 'Appointments' },
  { id: 'outstanding', label: 'Outstanding Balance', value: formatCurrency(outstanding.value), icon: 'bi bi-receipt', color: 'var(--warning)', group: 'Billing' },
  { id: 'prescriptions', label: 'Prescriptions', value: prescriptionsCount.value, icon: 'bi bi-prescription2', color: 'var(--success)', group: 'Medication' },
  { id: 'lab-results', label: 'Lab Results', value: labResultsCount.value, icon: 'bi bi-flask', color: 'var(--purple)', group: 'Laboratory' },
])

const nextAppointment = computed(() => {
  const now = new Date()
  return (
    appointments.value
      .filter(
        (a) =>
          (a.status === 'pending' || a.status === 'confirmed') &&
          new Date(`${a.appointment_date}T${a.appointment_time || '00:00'}`) >= now
      )
      .sort((a, b) =>
        `${a.appointment_date}T${a.appointment_time || '00:00'}`.localeCompare(`${b.appointment_date}T${b.appointment_time || '00:00'}`)
      )[0] || null
  )
})

const statusBadge = (s) =>
  ({ pending: 'badge-warning', confirmed: 'badge-info', completed: 'badge-success', cancelled: 'badge-danger' }[s] || 'badge-muted')

const queueBadge = (s) =>
  ({ waiting: 'badge-warning', called: 'badge-info', in_service: 'badge-success', completed: 'badge-info', cancelled: 'badge-danger' }[s] || 'badge-muted')

const loadDashboard = async () => {
  loading.value = true
  try {
    const [apptsRes, countRes, billingRes, rxRes, labRes] = await Promise.all([
      getMyAppointments({ per_page: 100 }),
      getMyAppointments({ per_page: 1 }),
      getMyBilling(),
      getMyPrescriptions(),
      getMyLabResults(),
    ])
    appointments.value = apptsRes?.data ?? []
    upcomingCount.value = countRes?.total ?? 0
    outstanding.value = billingRes?.outstanding ?? 0
    prescriptionsCount.value = (rxRes?.data ?? rxRes ?? []).length
    labResultsCount.value = (labRes?.data ?? labRes ?? []).length
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

const loadQueue = async () => {
  loadingQueue.value = true
  try {
    const res = await getMyQueue()
    queue.value = res?.data ?? res ?? []
  } catch (error) {
    toast.error(error.message)
  } finally {
    loadingQueue.value = false
  }
}

onMounted(() => {
  loadDashboard()
  loadQueue()
})
</script>

<style scoped>
.next-appt {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.next-appt-body {
  flex: 1;
  min-width: 180px;
}

.next-appt-name {
  font-size: 16px;
  font-weight: 700;
  color: var(--text-strong);
}

.next-appt-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.next-appt-meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.next-appt-meta i {
  color: var(--primary);
}

.queue-ticket {
  text-align: center;
  padding: 0.75rem 0;
}

.queue-number {
  font-size: 44px;
  font-weight: 800;
  letter-spacing: 0.04em;
  color: var(--primary);
  line-height: 1;
}

.queue-label {
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1px;
  color: var(--text-muted);
  margin: 6px 0 12px;
}

.queue-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.9rem;
  flex-wrap: wrap;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.queue-meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.queue-meta i {
  color: var(--primary);
}
</style>

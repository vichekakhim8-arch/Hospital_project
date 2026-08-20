<template>
  <div class="page">
    <PageHeader title="Queue" subtitle="Check your current queue position and status." />

    <div class="card card-pad">
      <LoadingState v-if="loading" text="Checking your queue…" :rows="2" />
      <template v-else-if="activeQueue.length">
        <div class="ticket-grid">
          <div v-for="q in activeQueue" :key="q.id" class="ticket-card">
            <div class="ticket-head">
              <div class="ticket-number">{{ q.queue_number }}</div>
              <span class="badge" :class="queueBadge(q.status)">{{ q.status }}</span>
            </div>
            <div class="ticket-label">Your queue number</div>
            <div class="divider"></div>
            <div class="ticket-info">
              <div><i class="bi bi-person-badge" aria-hidden="true"></i><span>{{ q.doctor?.name || '—' }}</span></div>
              <div><i class="bi bi-clock" aria-hidden="true"></i><span>{{ formatDateTime(q.created_at) }}</span></div>
            </div>
          </div>
        </div>
      </template>
      <EmptyState
        v-else
        icon="bi bi-clock-history"
        title="You have no active queue tickets"
        message="When your appointment is registered, your queue ticket will appear here."
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { getMyQueue } from '../../services/patientService'
import { formatDateTime } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()

const loading = ref(false)
const queue = ref([])

const activeQueue = computed(() =>
  queue.value.filter((q) => ['waiting', 'called', 'in_service'].includes(q.status))
)

const queueBadge = (s) =>
  ({ waiting: 'badge-warning', called: 'badge-info', in_service: 'badge-success', completed: 'badge-info', cancelled: 'badge-danger' }[s] || 'badge-muted')

const load = async () => {
  loading.value = true
  try {
    const res = await getMyQueue()
    queue.value = res?.data ?? res ?? []
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.ticket-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
}

.ticket-card {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  padding: 1.5rem 1.75rem;
  text-align: center;
  box-shadow: var(--shadow-sm);
}

.ticket-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.ticket-number {
  font-size: 56px;
  font-weight: 800;
  letter-spacing: 0.05em;
  color: var(--primary);
  line-height: 1;
}

.ticket-label {
  font-size: 11.5px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 1.2px;
  color: var(--text-muted);
  margin-top: 8px;
  text-align: left;
}

.ticket-info {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  font-size: 13.5px;
  color: var(--text-secondary);
}

.ticket-info div {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.ticket-info i {
  width: 18px;
  text-align: center;
  color: var(--primary);
}
</style>
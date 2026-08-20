<template>
  <div class="page">
    <PageHeader title="Prescriptions" subtitle="View your active and past prescriptions." />

    <div class="card card-pad">
      <LoadingState v-if="loading" text="Loading prescriptions…" :rows="4" />
      <template v-else-if="prescriptions.length">
        <div class="rx-list">
          <div v-for="rx in prescriptions" :key="rx.id" class="rx-card card">
            <div class="rx-head">
              <div class="cell-user">
                <div class="avatar">{{ getInitials(rx.doctor?.name) }}</div>
                <div>
                  <div class="name">{{ rx.doctor?.name || 'Doctor' }}</div>
                  <div class="meta"><i class="bi bi-calendar3" aria-hidden="true"></i> {{ formatDate(rx.prescription_date) }}</div>
                </div>
              </div>
              <span class="badge" :class="rxStatusBadge(rx.status)">{{ rx.status || '—' }}</span>
            </div>

            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>Medicine</th>
                    <th>Dosage</th>
                    <th>Frequency</th>
                    <th>Duration</th>
                    <th class="text-right">Qty</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="item in rx.items" :key="item.medicine_id">
                    <td><span class="strong">{{ item.medicine_name || '—' }}</span></td>
                    <td><span class="muted">{{ item.dosage || '—' }}</span></td>
                    <td><span class="muted">{{ item.frequency || '—' }}</span></td>
                    <td><span class="muted">{{ item.duration || '—' }}</span></td>
                    <td class="text-right"><span class="muted">{{ item.quantity ?? '—' }}</span></td>
                  </tr>
                  <tr v-if="!rx.items?.length">
                    <td colspan="5"><span class="muted">No items on this prescription.</span></td>
                  </tr>
                </tbody>
              </table>
            </div>

            <p v-if="rx.notes" class="rx-notes"><i class="bi bi-journal-text" aria-hidden="true"></i> {{ rx.notes }}</p>
          </div>
        </div>
      </template>
      <EmptyState
        v-else
        icon="bi bi-prescription2"
        title="No prescriptions yet"
        message="Your prescriptions will appear here once prescribed by your doctor."
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { getMyPrescriptions } from '../../services/patientService'
import { getInitials, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()

const loading = ref(false)
const prescriptions = ref([])

const rxStatusBadge = (s) => {
  const status = String(s || '').toLowerCase()
  if (status === 'active') return 'badge-success'
  if (status === 'dispensed' || status === 'completed') return 'badge-info'
  if (status === 'cancelled') return 'badge-danger'
  if (status === 'pending') return 'badge-warning'
  return 'badge-muted'
}

const load = async () => {
  loading.value = true
  try {
    const res = await getMyPrescriptions()
    prescriptions.value = res?.data ?? res ?? []
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.rx-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.rx-card {
  padding: 1rem 1.25rem;
}

.rx-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 0.85rem;
  flex-wrap: wrap;
}

.rx-head .meta {
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.rx-notes {
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0.85rem 0 0;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border);
}

.rx-notes i {
  color: var(--primary);
  margin-top: 2px;
}
</style>
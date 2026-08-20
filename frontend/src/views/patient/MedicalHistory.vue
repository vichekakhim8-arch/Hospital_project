<template>
  <div class="page">
    <PageHeader title="Medical History" subtitle="Your complete medical history at a glance." />

    <div class="card card-pad">
      <LoadingState v-if="loading" text="Loading medical history…" :rows="4" />
      <template v-else-if="records.length">
        <div class="timeline">
          <div v-for="record in records" :key="record.id" class="timeline-item">
            <div class="timeline-marker" aria-hidden="true"><i class="bi bi-file-medical"></i></div>
            <div class="timeline-card">
              <div class="timeline-head">
                <div class="timeline-heading">
                  <div class="timeline-title">{{ record.title }}</div>
                  <div class="timeline-meta">
                    <span><i class="bi bi-calendar3" aria-hidden="true"></i>{{ formatDate(record.record_date) }}</span>
                    <span><i class="bi bi-person-badge" aria-hidden="true"></i>{{ record.doctor?.name || '—' }}</span>
                  </div>
                </div>
                <span v-if="record.status" class="badge" :class="recordStatusBadge(record.status)">{{ record.status }}</span>
              </div>

              <div v-if="record.diagnoses?.length" class="timeline-section">
                <h4>Diagnoses</h4>
                <div class="chips">
                  <span
                    v-for="d in record.diagnoses"
                    :key="d.id"
                    class="badge"
                    :class="severityBadge(d.severity)"
                  >
                    <i class="bi bi-patch-check" aria-hidden="true"></i>
                    {{ d.diagnosis_name }}
                    <em v-if="d.diagnosis_code">({{ d.diagnosis_code }})</em>
                    <span v-if="d.severity" class="chip-severity">{{ d.severity }}</span>
                  </span>
                </div>
              </div>

              <div v-if="record.diagnosis_summary" class="timeline-section">
                <h4>Summary</h4>
                <p>{{ record.diagnosis_summary }}</p>
              </div>

              <div v-if="record.symptoms" class="timeline-section">
                <h4>Symptoms</h4>
                <p>{{ record.symptoms }}</p>
              </div>

              <div v-if="record.treatment_plan" class="timeline-section">
                <h4>Treatment Plan</h4>
                <p>{{ record.treatment_plan }}</p>
              </div>

              <p v-if="record.notes" class="timeline-notes">
                <i class="bi bi-journal-text" aria-hidden="true"></i>
                {{ record.notes }}
              </p>
            </div>
          </div>
        </div>
      </template>
      <EmptyState
        v-else
        icon="bi bi-journal-medical"
        title="No medical history yet"
        message="Your medical records will appear here after your first consultation."
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { getMyHistory } from '../../services/patientService'
import { formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()

const loading = ref(false)
const records = ref([])

const severityBadge = (s) => {
  const severity = String(s || '').toLowerCase()
  if (severity === 'mild') return 'badge-info'
  if (severity === 'moderate') return 'badge-warning'
  if (severity === 'severe' || severity === 'critical') return 'badge-danger'
  return 'badge-muted'
}

const recordStatusBadge = (s) => {
  const status = String(s || '').toLowerCase()
  if (status === 'completed') return 'badge-success'
  if (status === 'ongoing' || status === 'follow_up') return 'badge-info'
  return 'badge-muted'
}

const load = async () => {
  loading.value = true
  try {
    const res = await getMyHistory()
    records.value = res?.data ?? res ?? []
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.timeline {
  position: relative;
  padding-left: 2.25rem;
}

.timeline::before {
  content: '';
  position: absolute;
  left: 11px;
  top: 8px;
  bottom: 8px;
  width: 2px;
  background: var(--border);
}

.timeline-item {
  position: relative;
  padding-bottom: 1.25rem;
}

.timeline-item:last-child {
  padding-bottom: 0;
}

.timeline-marker {
  position: absolute;
  left: -2.25rem;
  top: 6px;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: var(--primary-soft);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.7rem;
  border: 2px solid var(--surface);
}

.timeline-card {
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 1rem 1.25rem;
  background: var(--surface);
  box-shadow: var(--shadow-xs);
}

.timeline-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.timeline-heading {
  min-width: 0;
}

.timeline-title {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--text-strong);
}

.timeline-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.timeline-meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.timeline-meta i {
  color: var(--primary);
}

.timeline-section {
  margin-top: 0.9rem;
}

.timeline-section h4 {
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: var(--text-muted);
  margin-bottom: 5px;
}

.timeline-section p {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--text);
  white-space: pre-line;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.chip-severity {
  font-style: normal;
  font-weight: 700;
  text-transform: uppercase;
  font-size: 9.5px;
  padding: 1px 6px;
  border-radius: 50px;
  background: rgba(255, 255, 255, 0.55);
}

.timeline-notes {
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0.9rem 0 0;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border);
}

.timeline-notes i {
  color: var(--primary);
  margin-top: 2px;
}
</style>
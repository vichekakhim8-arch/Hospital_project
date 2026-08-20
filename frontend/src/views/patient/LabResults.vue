<template>
  <div class="page">
    <PageHeader title="Lab Results" subtitle="Review your laboratory test results." />

    <div class="card card-pad">
      <LoadingState v-if="loading" text="Loading lab results…" :rows="4" />
      <template v-else-if="results.length">
        <div class="lab-list">
          <div v-for="result in results" :key="result.id" class="lab-card card">
            <div class="lab-head">
              <div class="lab-heading">
                <div class="lab-title">{{ result.lab_test?.name || 'Lab Test' }}</div>
                <div class="lab-meta">
                  <span><i class="bi bi-upc-scan" aria-hidden="true"></i>{{ result.lab_test?.code || '—' }}</span>
                  <span><i class="bi bi-calendar3" aria-hidden="true"></i>{{ formatDate(result.result_date) }}</span>
                  <span v-if="result.lab_request?.request_number"><i class="bi bi-receipt" aria-hidden="true"></i>{{ result.lab_request.request_number }}</span>
                </div>
              </div>
              <span class="badge" :class="resultBadge(result.status)">{{ result.status || '—' }}</span>
            </div>

            <div v-if="resultEntries(result).length" class="lab-results-grid">
              <div v-for="[key, value] in resultEntries(result)" :key="key" class="lab-result-item">
                <span class="lab-result-key">{{ key }}</span>
                <span class="lab-result-value">{{ displayValue(value) }}</span>
              </div>
            </div>

            <p v-if="result.notes" class="lab-notes"><i class="bi bi-journal-text" aria-hidden="true"></i> {{ result.notes }}</p>
          </div>
        </div>
      </template>
      <EmptyState
        v-else
        icon="bi bi-flask"
        title="No lab results yet"
        message="Your laboratory results will appear here once your tests are completed."
      />
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { getMyLabResults } from '../../services/patientService'
import { formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const toast = useToast()

const loading = ref(false)
const results = ref([])

const resultBadge = (s) => {
  const status = String(s || '').toLowerCase()
  if (status === 'normal') return 'badge-success'
  if (status === 'abnormal') return 'badge-danger'
  if (status === 'completed') return 'badge-info'
  if (status === 'pending') return 'badge-warning'
  return 'badge-muted'
}

const resultEntries = (result) => {
  const data = result?.result_data
  if (!data) return []
  if (Array.isArray(data)) return data.map((value, index) => [String(index + 1), value])
  if (typeof data === 'object') return Object.entries(data)
  return [['Result', data]]
}

const displayValue = (value) => {
  if (value === null || value === undefined || value === '') return '—'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}

const load = async () => {
  loading.value = true
  try {
    const res = await getMyLabResults()
    results.value = res?.data ?? res ?? []
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.lab-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.lab-card {
  padding: 1rem 1.25rem;
}

.lab-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
}

.lab-heading {
  min-width: 0;
}

.lab-title {
  font-size: 15.5px;
  font-weight: 700;
  color: var(--text-strong);
}

.lab-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 4px;
  font-size: 12.5px;
  color: var(--text-secondary);
}

.lab-meta span {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.lab-meta i {
  color: var(--primary);
}

.lab-results-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 0.6rem;
  margin-top: 0.85rem;
  padding-top: 0.85rem;
  border-top: 1px dashed var(--border);
}

.lab-result-item {
  display: flex;
  flex-direction: column;
  gap: 2px;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  padding: 0.55rem 0.7rem;
}

.lab-result-key {
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  color: var(--text-muted);
  word-break: break-word;
}

.lab-result-value {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-strong);
  word-break: break-word;
}

.lab-notes {
  display: flex;
  align-items: flex-start;
  gap: 0.4rem;
  font-size: 13px;
  color: var(--text-secondary);
  margin: 0.85rem 0 0;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border);
}

.lab-notes i {
  color: var(--primary);
  margin-top: 2px;
}
</style>
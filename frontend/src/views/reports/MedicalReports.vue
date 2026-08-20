<template>
  <div class="page">
    <PageHeader title="Medical Reports" subtitle="Clinical outcomes and patient activity analytics.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="loadData">
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="reports-medical-reports-card-order" />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Appointment Status</h3>
          <span class="badge badge-success">Live</span>
        </div>
        <div class="list">
          <div class="list-row" v-for="row in statusRows" :key="row.name">
            <span>{{ row.name }}</span>
            <div class="progress"><span :style="{ width: row.pct + '%', background: row.color }"></span></div>
            <strong>{{ row.count }}</strong>
          </div>
          <EmptyState v-if="statusRows.length === 0" icon="bi bi-clipboard-data" title="No data yet" message="Appointment statistics appear once patients book visits." />
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Recent Patients</h3>
          <span class="badge badge-info">Latest registrations</span>
        </div>
        <div class="dept-list">
          <div class="dept-item" v-for="p in recentPatients" :key="p.id">
            <div class="dept-head">
              <span>{{ p.name }}</span>
              <span class="badge" :class="patientStatusClass(p.status)">{{ patientStatusLabel(p.status) }}</span>
            </div>
            <div class="muted">{{ p.patient_number || `#${p.id}` }}</div>
          </div>
          <EmptyState v-if="recentPatients.length === 0" icon="bi bi-people" title="No patients yet" message="Patients appear once they register." />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { reportService } from '../../services/reportService'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { formatCurrency } from '../../utils/formatters.js'

const toast = useToast()

const summary = ref(null)

const STATUS_COLORS = {
  pending: 'var(--warning)',
  confirmed: 'var(--primary)',
  completed: 'var(--success)',
  cancelled: 'var(--danger)',
}

const metricCards = computed(() => {
  const s = summary.value || {}
  return [
    { id: 'patients-treated', label: 'Total Patients', value: String(s.total_patients ?? 0), icon: 'bi bi-people-fill', color: 'var(--primary)' },
    { id: 'doctors', label: 'Active Doctors', value: String(s.total_doctors ?? 0), icon: 'bi bi-person-heart', color: 'var(--success)' },
    { id: 'today-appointments', label: "Today's Appointments", value: String(s.today_appointments ?? 0), icon: 'bi bi-calendar-check', color: 'var(--warning)' },
    { id: 'revenue', label: 'Revenue', value: formatCurrency(s.revenue ?? 0), icon: 'bi bi-cash', color: 'var(--purple)' },
  ]
})

const statusRows = computed(() => {
  const byStatus = summary.value?.appointments_by_status || {}
  const rows = Object.entries(byStatus).map(([name, count]) => ({
    name: String(name).charAt(0).toUpperCase() + String(name).slice(1),
    count: Number(count),
    color: STATUS_COLORS[name] || 'var(--primary)',
  }))
  const max = Math.max(1, ...rows.map((r) => r.count))
  rows.forEach((r) => {
    r.pct = Math.round((r.count / max) * 100)
  })
  return rows.sort((a, b) => b.count - a.count)
})

const recentPatients = computed(() => summary.value?.recent_patients || [])

function patientStatusLabel(status) {
  return String(status || 'active')
}

function patientStatusClass(status) {
  return String(status || '').toLowerCase() === 'active' ? 'badge-success' : 'badge-muted'
}

async function loadData() {
  try {
    const res = await reportService.getSummary()
    summary.value = res?.data ?? res ?? null
  } catch (e) {
    toast.error(e.message)
  }
}

onMounted(loadData)
</script>

<style scoped>
.list,
.dept-list { display: flex; flex-direction: column; gap: 0.9rem; }

.list-row {
  display: grid;
  grid-template-columns: 1fr 1.5fr auto;
  align-items: center;
  gap: 0.8rem;
  font-size: 13.5px;
}

.list-row strong {
  font-size: 13px;
  color: var(--text-strong);
}

.progress {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: var(--gray-200);
  overflow: hidden;
}

.progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
}

.dept-item {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid var(--border);
}
.dept-item:last-of-type { border-bottom: none; padding-bottom: 0; }

.dept-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 13.5px;
}
</style>
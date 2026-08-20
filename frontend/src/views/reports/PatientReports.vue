<template>
  <div class="page">
    <PageHeader title="Patient Reports" subtitle="Demographic insights and patient activity.">
      <template #actions>
        <select class="form-select" style="width:auto" v-model="range" aria-label="Report period" @change="loadData">
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
        <button class="btn btn-outline" type="button" @click="loadData">
          <i class="bi bi-arrow-clockwise" aria-hidden="true"></i>
          Refresh
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="reports-patient-reports-card-order" />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Patient Age Groups</h3>
          <span class="badge badge-success"><i class="bi bi-people" aria-hidden="true"></i> {{ patients.length }} listed</span>
        </div>
        <div class="donut-wrap">
          <div class="donut-chart" :style="{ background: donutStyle }">
            <div class="donut-inner">
              <strong>{{ adultPct }}%</strong>
              <small>Adults</small>
            </div>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Care Utilization</h3>
          <span class="badge badge-info">Live</span>
        </div>
        <div class="list">
          <div class="list-row" v-for="row in usage" :key="row.label">
            <span>{{ row.label }}</span>
            <div class="progress"><span :style="{ width: row.value + '%', background: row.color }"></span></div>
            <strong>{{ row.value }}%</strong>
          </div>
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

const toast = useToast()

const range = ref('30')
const report = ref(null)

const patients = computed(() => report.value?.patients || [])

const metricCards = computed(() => {
  const r = report.value || {}
  return [
    { id: 'total-patients', label: 'Total Patients', value: String(r.total_patients ?? 0), color: 'var(--primary)', icon: 'bi bi-people-fill' },
    { id: 'new-patients', label: 'New Patients', value: String(r.new_patients ?? 0), color: 'var(--success)', icon: 'bi bi-person-plus' },
    { id: 'active-appointments', label: 'Active Appointments', value: String(r.active_appointments ?? 0), color: 'var(--warning)', icon: 'bi bi-calendar-check' },
    { id: 'listed', label: 'Patients Listed', value: String(patients.value.length), color: 'var(--purple)', icon: 'bi bi-person-vcard' },
  ]
})

function ageGroup(p) {
  if (!p.date_of_birth) return 'adult'
  const age = Math.floor((Date.now() - new Date(p.date_of_birth).getTime()) / (365.25 * 24 * 60 * 60 * 1000))
  if (age < 18) return 'child'
  if (age >= 60) return 'senior'
  return 'adult'
}

const ageGroups = computed(() => {
  const counts = { child: 0, adult: 0, senior: 0 }
  patients.value.forEach((p) => {
    counts[ageGroup(p)] += 1
  })
  return counts
})

const totalPatients = computed(() => patients.value.length || 1)

const childPct = computed(() => Math.round((ageGroups.value.child / totalPatients.value) * 100))
const adultPct = computed(() => Math.round((ageGroups.value.adult / totalPatients.value) * 100))
const seniorPct = computed(() => Math.max(0, 100 - childPct.value - adultPct.value))

const donutStyle = computed(
  () =>
    `conic-gradient(var(--primary) 0 ${adultPct.value}%, var(--warning) ${adultPct.value}% ${adultPct.value + childPct.value}%, var(--purple) ${adultPct.value + childPct.value}% 100%)`
)

const usage = computed(() => {
  const withAppointments = patients.value.filter((p) => (p.appointments_count || 0) > 0).length
  const withRecords = patients.value.filter((p) => (p.medical_records_count || 0) > 0).length
  const newCount = report.value?.new_patients || 0
  const totalAll = report.value?.total_patients || 1
  return [
    { label: 'With Appointments', value: Math.round((withAppointments / totalPatients.value) * 100), color: 'var(--primary)' },
    { label: 'With Medical Records', value: Math.round((withRecords / totalPatients.value) * 100), color: 'var(--success)' },
    { label: 'New This Period', value: Math.round((newCount / totalAll) * 100), color: 'var(--warning)' },
  ]
})

function datesFor(rangeDays) {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - Number(rangeDays))
  return {
    from: from.toISOString().slice(0, 10),
    to: to.toISOString().slice(0, 10),
  }
}

async function loadData() {
  try {
    const res = await reportService.getPatientReport(datesFor(range.value))
    report.value = res?.data ?? res ?? null
  } catch (e) {
    toast.error(e.message)
  }
}

onMounted(loadData)
</script>

<style scoped>
.donut-wrap {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 200px;
}

.donut-chart {
  width: 160px;
  height: 160px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.donut-inner {
  width: 106px;
  height: 106px;
  border-radius: 50%;
  background: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
}

.donut-inner strong { font-size: 22px; color: var(--text-strong); }
.donut-inner small { color: var(--text-muted); font-size: 12px; }

.list { display: flex; flex-direction: column; gap: 0.9rem; }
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
  background: var(--gray-200);
  border-radius: 999px;
  overflow: hidden;
}

.progress span {
  display: block;
  height: 100%;
  border-radius: inherit;
}
</style>
<template>
  <div class="page">
    <PageHeader title="Medical Reports" subtitle="Clinical outcomes and department performance analytics.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="handleFilter">
          <i class="bi bi-filter" aria-hidden="true"></i>
          Filter
        </button>
        <button class="btn btn-primary" type="button" @click="handleExport">
          <i class="bi bi-download" aria-hidden="true"></i>
          Export
        </button>
      </template>
    </PageHeader>

    <DraggableStatGrid :cards="metricCards" storage-key="reports-medical-reports-card-order" />

    <div class="split-2">
      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Clinical Outcomes</h3>
          <span class="badge badge-success">Stable</span>
        </div>
        <div class="list">
          <div class="list-row" v-for="row in outcomes" :key="row.label">
            <span>{{ row.label }}</span>
            <div class="progress"><span :style="{ width: row.value + '%', background: row.color }"></span></div>
            <strong>{{ row.value }}%</strong>
          </div>
        </div>
      </div>

      <div class="card card-pad">
        <div class="card-head compact">
          <h3>Top Departments</h3>
          <span class="badge badge-info">Live</span>
        </div>
        <div class="dept-list">
          <div class="dept-item" v-for="dept in departments" :key="dept.name">
            <div class="dept-head">
              <span>{{ dept.name }}</span>
              <strong>{{ dept.score }}%</strong>
            </div>
            <div class="progress"><span :style="{ width: dept.score + '%', background: dept.color }"></span></div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'

const toast = useToast()

const summary = ref([
  { label: 'Patients Treated', value: '2,480', icon: 'bi bi-people-fill', color: 'var(--primary)' },
  { label: 'Readmission', value: '4.8%', icon: 'bi bi-arrow-repeat', color: 'var(--warning)' },
  { label: 'Average Recovery', value: '5.2 days', icon: 'bi bi-clock-history', color: 'var(--success)' },
  { label: 'Surgery Success', value: '97.1%', icon: 'bi bi-check2-circle', color: 'var(--purple)' },
])

const metricCards = computed(() =>
  summary.value.map((item) => ({
    id: item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    label: item.label,
    value: item.value,
    icon: item.icon,
    color: item.color,
  }))
)

const outcomes = ref([
  { label: 'Recovery Rate', value: 94, color: 'var(--primary)' },
  { label: 'Medication Adherence', value: 88, color: 'var(--success)' },
  { label: 'Follow-up Completion', value: 80, color: 'var(--warning)' },
  { label: 'Patient Safety', value: 96, color: 'var(--purple)' },
])

const departments = ref([
  { name: 'Cardiology', score: 94, color: 'var(--primary)' },
  { name: 'Neurology', score: 88, color: 'var(--success)' },
  { name: 'Pediatrics', score: 90, color: 'var(--warning)' },
  { name: 'Orthopedics', score: 82, color: 'var(--purple)' },
])

const handleExport = () => {
  toast.info('Medical report export is being prepared…')
}

const handleFilter = () => {
  toast.info('Filter options are opening\u2026')
}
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

.dept-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  font-size: 13.5px;
}

.dept-head strong {
  font-size: 13px;
  color: var(--text-strong);
}
</style>

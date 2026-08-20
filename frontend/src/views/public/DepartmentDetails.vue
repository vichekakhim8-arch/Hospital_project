<template>
  <div class="DepartmentDetails page-container">
    <AppLoader v-if="loading" text="Loading department..." />

    <template v-else>
      <div v-if="department">
        <section class="card dept-hero">
          <div class="dept-hero-icon" :style="department.color ? { background: department.color } : {}">
            <i :class="department.icon || 'bi bi-diagram-3'" aria-hidden="true"></i>
          </div>
          <div class="dept-hero-info">
            <h1 class="dept-title">{{ department.name }}</h1>
            <span class="badge badge-primary" v-if="department.code">
              <i class="bi bi-hash" aria-hidden="true"></i> {{ department.code }}
            </span>
            <p class="dept-description">{{ department.description }}</p>
          </div>
        </section>

        <section class="card doctors-section">
          <div class="card-head">
            <h3><i class="bi bi-person-badge" aria-hidden="true"></i> Doctors in this Department</h3>
          </div>

          <div v-if="doctors.length" class="doctor-list">
            <RouterLink
              v-for="doc in doctors"
              :key="doc.id"
              :to="`/doctors/${doc.id}`"
              class="doctor-row"
            >
              <div class="avatar" v-if="doc.profile_image">
                <img :src="doc.profile_image" :alt="doc.name" />
              </div>
              <div v-else class="avatar">{{ getInitials(doc.name) }}</div>
              <div class="doctor-info">
                <span class="doctor-name">{{ doc.name }}</span>
                <span class="doctor-specialty">{{ doc.specialization }}</span>
              </div>
              <div class="doctor-meta">
                <span v-if="doc.experience_years">
                  <i class="bi bi-award" aria-hidden="true"></i> {{ doc.experience_years }} yrs
                </span>
                <span class="doctor-fee">{{ formatCurrency(doc.consultation_fee) }}</span>
              </div>
              <i class="bi bi-chevron-right arrow" aria-hidden="true"></i>
            </RouterLink>
          </div>
          <div v-else class="empty-state">
            <i class="bi bi-person-x" aria-hidden="true"></i>
            <h4>No doctors assigned</h4>
            <p>There are no doctors in this department yet.</p>
          </div>
        </section>

        <div class="back-row">
          <RouterLink to="/departments" class="btn btn-outline">
            <i class="bi bi-arrow-left" aria-hidden="true"></i> All Departments
          </RouterLink>
        </div>
      </div>

      <div v-else class="card empty-state">
        <i class="bi bi-diagram-3" aria-hidden="true"></i>
        <h4>Department not found</h4>
        <p>The department you are looking for does not exist.</p>
        <RouterLink to="/departments" class="btn btn-outline mt-3">Back to Departments</RouterLink>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'
import { formatCurrency, getInitials } from '../../utils/formatters'

const route = useRoute()
const publicStore = usePublicStore()
const toast = useToast()

const department = ref(null)
const doctors = ref([])
const loading = ref(false)

const loadDepartment = async (id) => {
  loading.value = true
  department.value = null
  doctors.value = []
  try {
    const data = await publicStore.fetchDepartment(id)
    department.value = data
    doctors.value = data?.doctors || []
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => loadDepartment(route.params.id))
watch(() => route.params.id, (id) => id && loadDepartment(id))
</script>

<style scoped>
.page-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.dept-hero {
  padding: 2.25rem;
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.dept-hero-icon {
  width: 72px;
  height: 72px;
  min-width: 72px;
  border-radius: 18px;
  background: var(--primary-gradient);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
  box-shadow: 0 10px 24px rgba(37, 99, 235, 0.22);
}

.dept-hero-info {
  flex: 1;
  min-width: 240px;
}

.dept-title {
  font-size: 1.7rem;
  font-weight: 800;
  margin-bottom: 0.5rem;
}

.dept-description {
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0.9rem 0 0;
  white-space: pre-line;
}

.doctors-section {
  overflow: hidden;
}

.doctors-section .card-head h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.doctors-section .card-head i {
  color: var(--primary);
}

.doctor-list {
  display: flex;
  flex-direction: column;
}

.doctor-row {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 0.9rem 1.25rem;
  border-bottom: 1px solid var(--border);
  text-decoration: none;
  transition: background 0.15s ease;
}

.doctor-row:last-child {
  border-bottom: none;
}

.doctor-row:hover {
  background: var(--gray-50);
}

.doctor-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.doctor-name {
  font-weight: 700;
  color: var(--text-strong);
  font-size: 0.95rem;
}

.doctor-specialty {
  font-size: 0.8rem;
  color: var(--primary);
  font-weight: 600;
}

.doctor-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  color: var(--text-secondary);
  font-size: 0.85rem;
}

.doctor-fee {
  font-weight: 700;
  color: var(--success-dark);
}

.arrow {
  color: var(--text-muted);
}

.back-row {
  margin-top: 1.5rem;
}
</style>
<template>
  <div class="Departments page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Our Departments</h1>
        <p class="page-subtitle">Explore the specialized care units at our hospital.</p>
      </div>
    </div>

    <AppLoader v-if="loading" text="Loading departments..." />

    <div v-else-if="departments.length" class="grid grid-3">
      <RouterLink
        v-for="dept in departments"
        :key="dept.id"
        :to="`/departments/${dept.id}`"
        class="card card-hover dept-card"
      >
        <div class="dept-head">
          <div class="dept-icon" :style="dept.color ? { background: dept.color } : {}">
            <i :class="dept.icon || 'bi bi-diagram-3'" aria-hidden="true"></i>
          </div>
          <span class="badge badge-primary" v-if="dept.doctors_count">
            {{ dept.doctors_count }} {{ dept.doctors_count === 1 ? 'Doctor' : 'Doctors' }}
          </span>
        </div>
        <h3 class="dept-name">{{ dept.name }}</h3>
        <p class="dept-desc">{{ dept.description }}</p>
        <span class="dept-link">View department <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
      </RouterLink>
    </div>

    <div v-else class="card empty-state">
      <i class="bi bi-diagram-3" aria-hidden="true"></i>
      <h4>No departments yet</h4>
      <p>Department information will appear here once available.</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'

const publicStore = usePublicStore()
const toast = useToast()

const { departments, loading } = storeToRefs(publicStore)

onMounted(() => {
  publicStore.fetchDepartments().catch((e) => toast.error(e.message))
})
</script>

<style scoped>
.page-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.page-header {
  margin-bottom: 1.5rem;
}

.dept-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  text-decoration: none;
}

.dept-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.35rem;
}

.dept-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--primary-gradient);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
}

.dept-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-strong);
}

.dept-desc {
  color: var(--text-secondary);
  font-size: 0.85rem;
  line-height: 1.55;
  margin: 0;
  flex: 1;
}

.dept-link {
  color: var(--primary);
  font-size: 0.83rem;
  font-weight: 600;
}
</style>
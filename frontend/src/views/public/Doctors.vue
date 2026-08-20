<template>
  <div class="Doctors page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Our Doctors</h1>
        <p class="page-subtitle">Find the right specialist for your needs.</p>
      </div>
    </div>

    <div class="toolbar">
      <div class="search-bar">
        <i class="bi bi-search" aria-hidden="true"></i>
        <input
          v-model="search"
          type="search"
          class="form-control"
          placeholder="Search doctors by name…"
          aria-label="Search doctors"
          @input="onSearch"
        />
      </div>
      <select v-model="departmentId" class="form-select" aria-label="Filter by department" @change="onDepartmentChange">
        <option value="">All Departments</option>
        <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
      </select>
    </div>

    <AppLoader v-if="loading" text="Loading doctors..." />

    <template v-else>
      <div v-if="doctors.length" class="grid grid-3">
        <RouterLink
          v-for="doc in doctors"
          :key="doc.id"
          :to="`/doctors/${doc.id}`"
          class="card card-hover doctor-card"
        >
          <div class="doctor-head">
            <div class="avatar lg" v-if="doc.profile_image">
              <img :src="doc.profile_image" :alt="doc.name" />
            </div>
            <div v-else class="avatar lg">{{ getInitials(doc.name) }}</div>
            <div class="doctor-head-info">
              <h3 class="doctor-name">{{ doc.name }}</h3>
              <span class="doctor-specialty">{{ doc.specialization }}</span>
            </div>
          </div>
          <div class="doctor-meta" v-if="doc.department?.name">
            <i class="bi bi-diagram-3" aria-hidden="true"></i>
            {{ doc.department.name }}
          </div>
          <div class="doctor-meta" v-if="doc.experience_years">
            <i class="bi bi-award" aria-hidden="true"></i>
            {{ doc.experience_years }} years of experience
          </div>
          <p class="doctor-bio">{{ doc.bio }}</p>
          <div class="doctor-footer">
            <span class="doctor-fee">{{ formatCurrency(doc.consultation_fee) }}</span>
            <span class="doctor-link">View profile <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
          </div>
        </RouterLink>
      </div>
      <div v-else class="card empty-state">
        <i class="bi bi-person-badge" aria-hidden="true"></i>
        <h4>No doctors found</h4>
        <p>Try adjusting your search or filter criteria.</p>
      </div>

      <div class="pagination-wrap" v-if="doctorPagination.last_page > 1">
        <span class="pagination-info">
          Showing {{ doctors.length }} of {{ doctorPagination.total }} doctors
        </span>
        <AppPagination
          :current-page="doctorPagination.current_page"
          :total-pages="doctorPagination.last_page"
          @change="onChangePage"
        />
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { storeToRefs } from 'pinia'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import { formatCurrency, getInitials } from '../../utils/formatters'

const publicStore = usePublicStore()
const toast = useToast()

const { doctors, loading, doctorPagination } = storeToRefs(publicStore)

const search = ref('')
const departmentId = ref('')
const departments = ref([])

let searchTimer = null

const loadDepartments = async () => {
  try {
    departments.value = await publicStore.fetchDepartments()
  } catch (e) {
    toast.error(e.message)
  }
}

const loadDoctors = async (page = 1) => {
  try {
    await publicStore.fetchDoctors({
      department_id: departmentId.value || undefined,
      search: search.value || undefined,
      page,
      per_page: 12,
    })
  } catch (e) {
    toast.error(e.message)
  }
}

const onSearch = () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => loadDoctors(1), 350)
}

const onDepartmentChange = () => {
  loadDoctors(1)
}

const onChangePage = (page) => {
  loadDoctors(page)
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

onMounted(() => {
  loadDepartments()
  loadDoctors(1)
})

onBeforeUnmount(() => clearTimeout(searchTimer))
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

.toolbar {
  margin-bottom: 1.5rem;
}

.doctor-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
  text-decoration: none;
}

.doctor-head {
  display: flex;
  align-items: center;
  gap: 0.9rem;
}

.doctor-head-info {
  min-width: 0;
}

.doctor-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-strong);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.doctor-specialty {
  display: block;
  font-size: 0.8rem;
  color: var(--primary);
  font-weight: 600;
  margin-top: 2px;
}

.doctor-meta {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.83rem;
  color: var(--text-secondary);
}

.doctor-meta i {
  color: var(--text-muted);
}

.doctor-bio {
  color: var(--text-secondary);
  font-size: 0.85rem;
  line-height: 1.55;
  margin: 0;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.doctor-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  padding-top: 0.75rem;
  border-top: 1px dashed var(--border);
}

.doctor-fee {
  font-weight: 700;
  color: var(--success-dark);
  font-size: 0.9rem;
}

.doctor-link {
  color: var(--primary);
  font-size: 0.8rem;
  font-weight: 600;
}

.pagination-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.75rem;
  flex-wrap: wrap;
}
</style>
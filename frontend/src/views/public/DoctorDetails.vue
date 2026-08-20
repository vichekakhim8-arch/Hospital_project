<template>
  <div class="DoctorDetails page-container">
    <AppLoader v-if="loading" text="Loading doctor..." />

    <template v-else>
      <div v-if="doctor" class="detail-layout">
        <section class="card profile-card">
          <div class="profile-head">
            <div class="avatar profile-avatar" v-if="doctor.profile_image">
              <img :src="doctor.profile_image" :alt="doctor.name" />
            </div>
            <div v-else class="avatar profile-avatar">{{ getInitials(doctor.name) }}</div>
            <div class="profile-info">
              <h1 class="profile-name">{{ doctor.name }}</h1>
              <span class="profile-specialty">{{ doctor.specialization }}</span>
              <div class="profile-badges">
                <span class="badge badge-primary" v-if="doctor.department?.name">
                  <i class="bi bi-diagram-3" aria-hidden="true"></i> {{ doctor.department.name }}
                </span>
                <span class="badge badge-success" v-if="doctor.status === 'active'">
                  <i class="bi bi-check-circle" aria-hidden="true"></i> Active
                </span>
              </div>
            </div>
          </div>

          <div class="profile-facts">
            <div class="fact" v-if="doctor.license_number">
              <i class="bi bi-patch-check" aria-hidden="true"></i>
              <div>
                <span class="fact-label">License</span>
                <span class="fact-value">{{ doctor.license_number }}</span>
              </div>
            </div>
            <div class="fact" v-if="doctor.experience_years">
              <i class="bi bi-award" aria-hidden="true"></i>
              <div>
                <span class="fact-label">Experience</span>
                <span class="fact-value">{{ doctor.experience_years }} years</span>
              </div>
            </div>
            <div class="fact">
              <i class="bi bi-currency-dollar" aria-hidden="true"></i>
              <div>
                <span class="fact-label">Consultation Fee</span>
                <span class="fact-value">{{ formatCurrency(doctor.consultation_fee) }}</span>
              </div>
            </div>
          </div>

          <p class="profile-bio">{{ doctor.bio }}</p>

          <div class="profile-actions">
            <RouterLink
              :to="{ path: '/book-appointment', query: { doctor_id: doctor.id } }"
              class="btn btn-primary"
            >
              <i class="bi bi-calendar-plus" aria-hidden="true"></i> Book Appointment
            </RouterLink>
            <RouterLink to="/doctors" class="btn btn-outline">
              <i class="bi bi-arrow-left" aria-hidden="true"></i> All Doctors
            </RouterLink>
          </div>
        </section>

        <section class="card schedule-card">
          <div class="card-head">
            <h3><i class="bi bi-calendar-week" aria-hidden="true"></i> Working Schedule</h3>
          </div>

          <div class="table-wrap" v-if="schedules.length">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Start Time</th>
                  <th>End Time</th>
                  <th>Max Patients</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="slot in schedules" :key="slot.id">
                  <td class="strong">{{ weekdayName(slot.day_of_week) }}</td>
                  <td>{{ slot.start_time }}</td>
                  <td>{{ slot.end_time }}</td>
                  <td>{{ slot.max_patients }}</td>
                  <td>
                    <span
                      :class="slot.status === 'active' ? 'badge badge-success' : 'badge badge-muted'"
                    >
                      <i
                        :class="slot.status === 'active' ? 'bi bi-check-circle' : 'bi bi-slash-circle'"
                        aria-hidden="true"
                      ></i>
                      {{ slot.status === 'active' ? 'Available' : 'Unavailable' }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <div v-else class="empty-state">
            <i class="bi bi-calendar-x" aria-hidden="true"></i>
            <h4>No schedule published</h4>
            <p>This doctor has not published their working hours yet.</p>
          </div>
        </section>
      </div>

      <div v-else class="card empty-state">
        <i class="bi bi-person-x" aria-hidden="true"></i>
        <h4>Doctor not found</h4>
        <p>The doctor you are looking for does not exist.</p>
        <RouterLink to="/doctors" class="btn btn-outline mt-3">Back to Doctors</RouterLink>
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

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const route = useRoute()
const publicStore = usePublicStore()
const toast = useToast()

const doctor = ref(null)
const schedules = ref([])
const loading = ref(false)

const weekdayName = (day) => WEEKDAYS[Number(day)] || day

const loadDoctor = async (id) => {
  loading.value = true
  doctor.value = null
  schedules.value = []
  try {
    const data = await publicStore.fetchDoctor(id)
    doctor.value = data
    schedules.value = data?.schedules || []
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
}

onMounted(() => loadDoctor(route.params.id))
watch(() => route.params.id, (id) => id && loadDoctor(id))
</script>

<style scoped>
.page-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.detail-layout {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
}

.profile-card {
  padding: 2rem;
}

.profile-head {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  flex-wrap: wrap;
}

.profile-avatar {
  width: 96px;
  height: 96px;
  min-width: 96px;
  font-size: 2rem;
  border-radius: 24px;
  box-shadow: 0 8px 20px rgba(37, 99, 235, 0.22);
}

.profile-info {
  min-width: 0;
  flex: 1;
}

.profile-name {
  font-size: 1.7rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.profile-specialty {
  display: block;
  color: var(--primary);
  font-weight: 600;
  font-size: 1rem;
  margin-top: 0.2rem;
}

.profile-badges {
  display: flex;
  gap: 0.5rem;
  margin-top: 0.7rem;
  flex-wrap: wrap;
}

.profile-facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 0.9rem;
  margin-top: 1.5rem;
  padding: 1.25rem;
  background: var(--gray-50);
  border: 1px solid var(--border);
  border-radius: var(--radius);
}

.fact {
  display: flex;
  align-items: center;
  gap: 0.8rem;
}

.fact i {
  font-size: 1.25rem;
  color: var(--primary);
}

.fact-label {
  display: block;
  font-size: 0.75rem;
  color: var(--text-muted);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.fact-value {
  display: block;
  font-weight: 700;
  color: var(--text-strong);
  font-size: 0.95rem;
}

.profile-bio {
  color: var(--text-secondary);
  line-height: 1.75;
  margin: 1.5rem 0 0;
}

.profile-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.5rem;
  flex-wrap: wrap;
}

.schedule-card {
  overflow: hidden;
}

.schedule-card .card-head h3 {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.schedule-card .card-head i {
  color: var(--primary);
}
</style>
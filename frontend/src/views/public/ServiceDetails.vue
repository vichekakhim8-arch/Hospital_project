<template>
  <div class="ServiceDetails page-container">
    <AppLoader v-if="loading" text="Loading service..." />

    <template v-else>
      <div v-if="service">
        <section class="card service-hero">
          <div class="service-icon">
            <i :class="service.icon || 'bi bi-heart-pulse'" aria-hidden="true"></i>
          </div>
          <div class="service-info">
            <h1 class="service-title">{{ service.name }}</h1>
            <span class="badge badge-success" v-if="service.status === 'active'">
              <i class="bi bi-check-circle" aria-hidden="true"></i> Available
            </span>
            <p class="service-description">{{ service.description }}</p>
          </div>
        </section>

        <section class="card service-cta">
          <div>
            <h3>Need this service?</h3>
            <p>Our specialists are ready to help. Book an appointment or get in touch with us.</p>
          </div>
          <div class="service-cta-actions">
            <RouterLink to="/book-appointment" class="btn btn-primary">
              <i class="bi bi-calendar-plus" aria-hidden="true"></i> Book Appointment
            </RouterLink>
            <RouterLink to="/contact" class="btn btn-outline">Contact Us</RouterLink>
          </div>
        </section>

        <div class="back-row">
          <RouterLink to="/services" class="btn btn-outline">
            <i class="bi bi-arrow-left" aria-hidden="true"></i> All Services
          </RouterLink>
        </div>
      </div>

      <div v-else class="card empty-state">
        <i class="bi bi-heart-pulse" aria-hidden="true"></i>
        <h4>Service not found</h4>
        <p>The service you are looking for does not exist.</p>
        <RouterLink to="/services" class="btn btn-outline mt-3">Back to Services</RouterLink>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'

const route = useRoute()
const publicStore = usePublicStore()
const toast = useToast()

const service = ref(null)
const loading = ref(false)

const loadService = async () => {
  loading.value = true
  service.value = null
  try {
    await publicStore.fetchHome()
    const id = Number(route.params.id)
    service.value = publicStore.services.find((s) => s.id === id) || null
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
}

onMounted(loadService)
</script>

<style scoped>
.page-container {
  max-width: 900px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.service-hero {
  padding: 2.25rem;
  display: flex;
  align-items: flex-start;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  flex-wrap: wrap;
}

.service-icon {
  width: 72px;
  height: 72px;
  min-width: 72px;
  border-radius: 18px;
  background: var(--primary-soft);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
}

.service-info {
  flex: 1;
  min-width: 240px;
}

.service-title {
  font-size: 1.7rem;
  font-weight: 800;
  margin-bottom: 0.6rem;
}

.service-description {
  color: var(--text-secondary);
  line-height: 1.7;
  margin: 0.9rem 0 0;
  white-space: pre-line;
}

.service-cta {
  padding: 1.5rem 2rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
}

.service-cta h3 {
  margin-bottom: 0.3rem;
}

.service-cta p {
  color: var(--text-secondary);
  margin: 0;
  font-size: 0.9rem;
}

.service-cta-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.back-row {
  margin-top: 1.5rem;
}
</style>
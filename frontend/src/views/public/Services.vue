<template>
  <div class="Services page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Our Services</h1>
        <p class="page-subtitle">A full range of medical services to care for you and your family.</p>
      </div>
    </div>

    <AppLoader v-if="loading" text="Loading services..." />

    <div v-else-if="services.length" class="grid grid-3">
      <RouterLink
        v-for="service in services"
        :key="service.id"
        :to="`/services/${service.id}`"
        class="card card-hover service-card"
      >
        <div class="service-icon">
          <i :class="service.icon || 'bi bi-heart-pulse'" aria-hidden="true"></i>
        </div>
        <h3 class="service-name">{{ service.name }}</h3>
        <p class="service-desc">{{ service.description }}</p>
        <span class="service-link">Learn more <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
      </RouterLink>
    </div>

    <div v-else class="card empty-state">
      <i class="bi bi-heart-pulse" aria-hidden="true"></i>
      <h4>No services yet</h4>
      <p>Services will be listed here once available.</p>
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

const { services, loading } = storeToRefs(publicStore)

onMounted(() => {
  publicStore.fetchHome().catch((e) => toast.error(e.message))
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

.service-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  text-decoration: none;
}

.service-icon {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--primary-soft);
  color: var(--primary);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.3rem;
  margin-bottom: 0.35rem;
}

.service-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-strong);
}

.service-desc {
  color: var(--text-secondary);
  font-size: 0.85rem;
  line-height: 1.55;
  margin: 0;
  flex: 1;
}

.service-link {
  color: var(--primary);
  font-size: 0.83rem;
  font-weight: 600;
}
</style>
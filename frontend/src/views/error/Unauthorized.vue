<template>
  <div class="error-page">
    <div class="error-code">403</div>
    <h1>Access denied</h1>
    <p>Your account does not have permission to view this page.</p>
    <router-link :to="homePath" class="btn btn-primary">
      <i class="bi bi-speedometer2" aria-hidden="true"></i>
      Go to my dashboard
    </router-link>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore, getDashboardRouteForRole } from '../../stores/authStore'

const auth = useAuthStore()
const homePath = computed(() => getDashboardRouteForRole(auth.user?.role))
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  text-align: center;
  padding: 2rem;
  background: var(--bg);
}
.error-code {
  font-size: 5rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--danger);
  line-height: 1;
}
.error-page h1 {
  font-size: 24px;
}
.error-page p {
  color: var(--text-secondary);
  margin-bottom: 1rem;
}
</style>
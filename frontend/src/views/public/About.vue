<template>
  <div class="About page-container">
    <AppLoader v-if="loading" text="Loading..." />

    <template v-else>
      <section class="about-hero">
        <h1 class="page-title">{{ hospital.hospital_name || 'About Us' }}</h1>
        <p class="page-subtitle">
          {{ hospital.hospital_tagline || 'Committed to patient-first healthcare.' }}
        </p>
      </section>

      <section class="about-grid">
        <div class="card about-card">
          <div class="about-card-icon"><i class="bi bi-buildings" aria-hidden="true"></i></div>
          <h2>Our Story</h2>
          <p class="about-text">
            {{ hospital.about_text || 'We are a modern healthcare facility dedicated to providing compassionate, high-quality medical care to every patient who walks through our doors.' }}
          </p>
        </div>

        <div class="card about-card">
          <div class="about-card-icon"><i class="bi bi-heart-pulse" aria-hidden="true"></i></div>
          <h2>Our Mission</h2>
          <p class="about-text">
            Our mission is to deliver accessible, reliable and patient-centered care — combining skilled specialists, modern technology and genuine compassion.
          </p>
        </div>
      </section>

      <section v-if="hasStats" class="stats-section">
        <h2 class="section-title">Hospital at a Glance</h2>
        <div class="grid grid-4">
          <div class="card stat-card-simple">
            <div class="stat-icon-box blue"><i class="bi bi-person-badge" aria-hidden="true"></i></div>
            <span class="stat-value">{{ stats.doctors || 0 }}</span>
            <span class="stat-label">Expert Doctors</span>
          </div>
          <div class="card stat-card-simple">
            <div class="stat-icon-box green"><i class="bi bi-diagram-3" aria-hidden="true"></i></div>
            <span class="stat-value">{{ stats.departments || 0 }}</span>
            <span class="stat-label">Departments</span>
          </div>
          <div class="card stat-card-simple">
            <div class="stat-icon-box purple"><i class="bi bi-heart-pulse" aria-hidden="true"></i></div>
            <span class="stat-value">{{ stats.services || 0 }}</span>
            <span class="stat-label">Medical Services</span>
          </div>
          <div class="card stat-card-simple">
            <div class="stat-icon-box orange"><i class="bi bi-newspaper" aria-hidden="true"></i></div>
            <span class="stat-value">{{ stats.articles || 0 }}</span>
            <span class="stat-label">Health Articles</span>
          </div>
        </div>
      </section>

      <section class="cta-section">
        <div class="card cta-card">
          <h2>Ready to see us?</h2>
          <p>Book an appointment with one of our specialists today.</p>
          <div class="cta-actions">
            <RouterLink to="/book-appointment" class="btn btn-primary">
              <i class="bi bi-calendar-plus" aria-hidden="true"></i> Book Appointment
            </RouterLink>
            <RouterLink to="/contact" class="btn btn-outline">Contact Us</RouterLink>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'

const publicStore = usePublicStore()
const toast = useToast()

const { hospital, stats, loading } = storeToRefs(publicStore)

const hasStats = computed(() => Object.keys(stats.value).length > 0)

if (!publicStore.articles.length && !loading.value) {
  publicStore.fetchHome().catch((e) => toast.error(e.message))
}
</script>

<style scoped>
.page-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.about-hero {
  text-align: center;
  margin-bottom: 2.5rem;
}

.about-hero .page-title {
  font-size: 2.2rem;
  margin-bottom: 0.5rem;
}

.about-hero .page-subtitle {
  font-size: 1rem;
  max-width: 620px;
  margin: 0 auto;
}

.about-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 1.25rem;
  margin-bottom: 2.5rem;
}

.about-card {
  padding: 2rem;
}

.about-card-icon {
  width: 54px;
  height: 54px;
  border-radius: 14px;
  background: var(--primary-gradient);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.35rem;
  margin-bottom: 1rem;
}

.about-card h2 {
  font-size: 1.2rem;
  margin-bottom: 0.6rem;
}

.about-text {
  color: var(--text-secondary);
  line-height: 1.75;
  margin: 0;
  white-space: pre-line;
}

.stats-section {
  margin-bottom: 2.5rem;
}

.section-title {
  font-size: 1.4rem;
  margin-bottom: 1.25rem;
  text-align: center;
}

.stat-card-simple {
  padding: 1.5rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
}

.stat-icon-box {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  margin-bottom: 0.5rem;
}

.stat-icon-box.blue { background: var(--primary); }
.stat-icon-box.green { background: var(--success); }
.stat-icon-box.purple { background: var(--purple); }
.stat-icon-box.orange { background: var(--warning); }

.stat-value {
  font-size: 1.7rem;
  font-weight: 800;
  color: var(--text-strong);
  line-height: 1.1;
}

.stat-label {
  font-size: 0.85rem;
  color: var(--text-secondary);
}

.cta-card {
  padding: 2.5rem;
  text-align: center;
  background: var(--primary-gradient);
  border: none;
}

.cta-card h2 {
  color: #fff;
  font-size: 1.5rem;
}

.cta-card p {
  color: rgba(255, 255, 255, 0.85);
  margin: 0.5rem 0 1.5rem;
}

.cta-actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.cta-card .btn-primary {
  background: #fff;
  color: var(--primary-dark);
  box-shadow: none;
}

.cta-card .btn-primary:hover {
  background: var(--gray-50);
}

.cta-card .btn-outline {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.45);
  color: #fff;
}

.cta-card .btn-outline:hover {
  background: #fff;
  color: var(--primary-dark);
}
</style>
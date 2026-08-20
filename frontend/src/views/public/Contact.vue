<template>
  <div class="Contact page-container">
    <div class="page-header contact-header">
      <div>
        <h1 class="page-title">Contact Us</h1>
        <p class="page-subtitle">We're here to help. Reach out to us any time.</p>
      </div>
    </div>

    <AppLoader v-if="loading" text="Loading contact information..." />

    <template v-else>
      <div class="contact-grid">
        <div class="card contact-card">
          <div class="contact-icon"><i class="bi bi-telephone" aria-hidden="true"></i></div>
          <h3>Phone</h3>
          <p>{{ hospital.hospital_phone || 'Not available' }}</p>
          <span class="contact-note">Call us for appointments and inquiries.</span>
        </div>
        <div class="card contact-card">
          <div class="contact-icon"><i class="bi bi-envelope" aria-hidden="true"></i></div>
          <h3>Email</h3>
          <p>{{ hospital.hospital_email || 'Not available' }}</p>
          <span class="contact-note">Send us an email and we'll get back to you.</span>
        </div>
        <div class="card contact-card">
          <div class="contact-icon"><i class="bi bi-geo-alt" aria-hidden="true"></i></div>
          <h3>Address</h3>
          <p>{{ hospital.hospital_address || 'Not available' }}</p>
          <span class="contact-note">Visit us at our main hospital building.</span>
        </div>
        <div class="card contact-card">
          <div class="contact-icon"><i class="bi bi-clock" aria-hidden="true"></i></div>
          <h3>Opening Hours</h3>
          <p>{{ hospital.hospital_hours || 'Not available' }}</p>
          <span class="contact-note">Open every day including holidays.</span>
        </div>
      </div>

      <div class="card contact-cta">
        <div>
          <h2>Ready to book an appointment?</h2>
          <p>Skip the queue and schedule your visit online in just a few clicks.</p>
        </div>
        <div class="contact-cta-actions">
          <RouterLink to="/book-appointment" class="btn btn-primary">
            <i class="bi bi-calendar-plus" aria-hidden="true"></i> Book Appointment
          </RouterLink>
          <RouterLink to="/doctors" class="btn btn-outline">Browse Doctors</RouterLink>
        </div>
      </div>
    </template>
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

const { hospital, loading } = storeToRefs(publicStore)

onMounted(() => {
  publicStore.fetchHome().catch((e) => toast.error(e.message))
})
</script>

<style scoped>
.page-container {
  max-width: 1100px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.contact-header {
  text-align: center;
  justify-content: center;
}

.contact-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 1.25rem;
  margin-bottom: 1.5rem;
}

.contact-card {
  padding: 1.75rem;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
}

.contact-icon {
  width: 56px;
  height: 56px;
  border-radius: 16px;
  background: var(--primary-gradient);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
  margin-bottom: 0.5rem;
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.22);
}

.contact-card h3 {
  font-size: 1rem;
}

.contact-card p {
  color: var(--text-strong);
  font-weight: 600;
  font-size: 0.95rem;
  margin: 0;
}

.contact-note {
  font-size: 0.8rem;
  color: var(--text-muted);
}

.contact-cta {
  padding: 2rem 2.25rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  flex-wrap: wrap;
  background: var(--primary-gradient);
  border: none;
}

.contact-cta h2 {
  color: #fff;
  font-size: 1.4rem;
}

.contact-cta p {
  color: rgba(255, 255, 255, 0.85);
  margin: 0.35rem 0 0;
}

.contact-cta-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.contact-cta .btn-primary {
  background: #fff;
  color: var(--primary-dark);
  box-shadow: none;
}

.contact-cta .btn-primary:hover {
  background: var(--gray-50);
}

.contact-cta .btn-outline {
  background: rgba(255, 255, 255, 0.14);
  border-color: rgba(255, 255, 255, 0.45);
  color: #fff;
}

.contact-cta .btn-outline:hover {
  background: #fff;
  color: var(--primary-dark);
}
</style>
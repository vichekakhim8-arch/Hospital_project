<template>
  <div class="public-layout">
    <header class="public-header" :class="{ scrolled }">
      <div class="container">
        <RouterLink to="/home" class="brand">
          <img v-if="hospital.logo" :src="hospital.logo" alt="Hospital logo" class="brand-logo" />
          <span class="brand-name">{{ hospital.name || 'Smart Hospital' }}</span>
        </RouterLink>

        <nav class="main-nav" :class="{ open: menuOpen }">
          <RouterLink to="/home">Home</RouterLink>
          <RouterLink to="/about">About</RouterLink>
          <RouterLink to="/doctors">Doctors</RouterLink>
          <RouterLink to="/departments">Departments</RouterLink>
          <RouterLink to="/services">Services</RouterLink>
          <RouterLink to="/health-articles">Health Articles</RouterLink>
          <RouterLink to="/contact">Contact</RouterLink>
          <div class="nav-cta">
            <RouterLink to="/book-appointment" class="btn btn-primary btn-sm">Book Appointment</RouterLink>
            <RouterLink to="/login" class="btn btn-outline btn-sm">Portal Login</RouterLink>
          </div>
        </nav>

        <button class="menu-toggle" @click="menuOpen = !menuOpen" aria-label="Toggle menu">
          <i :class="menuOpen ? 'bi bi-x-lg' : 'bi bi-list'" aria-hidden="true"></i>
        </button>
      </div>
    </header>

    <main class="public-main">
      <RouterView />
    </main>

    <footer class="public-footer">
      <div class="container footer-grid">
        <div>
          <h4>{{ hospital.name || 'Smart Hospital' }}</h4>
          <p>{{ hospital.tagline || 'Committed to patient-first healthcare.' }}</p>
        </div>
        <div>
          <h4>Quick Links</h4>
          <ul>
            <li><RouterLink to="/doctors">Our Doctors</RouterLink></li>
            <li><RouterLink to="/departments">Departments</RouterLink></li>
            <li><RouterLink to="/services">Services</RouterLink></li>
            <li><RouterLink to="/health-articles">Health Articles</RouterLink></li>
          </ul>
        </div>
        <div>
          <h4>Contact</h4>
          <ul class="contact-list">
            <li><i class="bi bi-telephone" aria-hidden="true"></i> {{ hospital.phone || '—' }}</li>
            <li><i class="bi bi-envelope" aria-hidden="true"></i> {{ hospital.email || '—' }}</li>
            <li><i class="bi bi-geo-alt" aria-hidden="true"></i> {{ hospital.address || '—' }}</li>
            <li><i class="bi bi-clock" aria-hidden="true"></i> {{ hospital.hours || '—' }}</li>
          </ul>
        </div>
        <div>
          <h4>Get Started</h4>
          <RouterLink to="/book-appointment" class="btn btn-primary btn-sm mb-2">Book an Appointment</RouterLink>
          <RouterLink to="/login" class="btn btn-outline btn-sm d-block">Staff / Patient Portal</RouterLink>
        </div>
      </div>
      <div class="container footer-bottom">
        <span>© {{ year }} {{ hospital.name || 'Smart Hospital' }}. All rights reserved.</span>
        <span>
          <RouterLink to="/privacy-policy">Privacy Policy</RouterLink>
          <RouterLink to="/terms-of-service">Terms of Service</RouterLink>
        </span>
      </div>
    </footer>
  </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import { publicService } from '../services/publicService'
import { useAuthStore, getDashboardRouteForRole } from '../stores/authStore'

const router = useRouter()
const authStore = useAuthStore()

const hospital = ref({})
const menuOpen = ref(false)
const scrolled = ref(false)
const year = new Date().getFullYear()

const onScroll = () => {
  scrolled.value = window.scrollY > 10
}

onMounted(async () => {
  window.addEventListener('scroll', onScroll)
  try {
    const data = await publicService.getHome()
    hospital.value = {
      name: data?.hospital?.hospital_name || 'Smart Hospital',
      tagline: data?.hospital?.hospital_tagline || '',
      logo: data?.hospital?.hospital_logo || null,
      phone: data?.hospital?.hospital_phone || '',
      email: data?.hospital?.hospital_email || '',
      address: data?.hospital?.hospital_address || '',
      hours: data?.hospital?.hospital_hours || '',
    }
  } catch {
    hospital.value = {}
  }
})

onBeforeUnmount(() => window.removeEventListener('scroll', onScroll))

const goToPortal = () => {
  if (authStore.isAuthenticated) {
    router.push(getDashboardRouteForRole(authStore.user?.role))
  } else {
    router.push('/login')
  }
}
</script>

<style scoped>
.public-layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--gray-50);
}

.public-header {
  position: sticky;
  top: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--border);
  transition: box-shadow 0.2s ease;
}

.public-header.scrolled {
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.06);
}

.public-header .container {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem 1.5rem;
  max-width: 1280px;
  margin: 0 auto;
}

.brand {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  text-decoration: none;
}

.brand-logo {
  width: 38px;
  height: 38px;
  object-fit: contain;
  border-radius: 8px;
}

.brand-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-strong);
  letter-spacing: -0.01em;
}

.main-nav {
  display: flex;
  align-items: center;
  gap: 1.4rem;
}

.main-nav a {
  color: var(--text-secondary);
  text-decoration: none;
  font-size: 0.9rem;
  font-weight: 500;
  transition: color 0.15s ease;
}

.main-nav a:hover,
.main-nav a.router-link-exact-active {
  color: var(--primary);
}

.nav-cta {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-left: 0.6rem;
  border-left: 1px solid var(--border);
  padding-left: 1rem;
}

.menu-toggle {
  display: none;
  background: none;
  border: none;
  font-size: 1.4rem;
  color: var(--text-strong);
  cursor: pointer;
}

.public-main {
  flex: 1;
}

.public-footer {
  background: #0f172a;
  color: #cbd5e1;
  margin-top: auto;
}

.footer-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 2rem;
  padding: 3rem 1.5rem 2rem;
  max-width: 1280px;
  margin: 0 auto;
}

.public-footer h4 {
  color: #fff;
  font-size: 0.95rem;
  margin-bottom: 0.9rem;
}

.public-footer p {
  font-size: 0.85rem;
  line-height: 1.6;
  margin: 0;
}

.public-footer ul {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.5rem;
}

.public-footer a {
  color: #cbd5e1;
  text-decoration: none;
  font-size: 0.85rem;
}

.public-footer a:hover {
  color: #fff;
}

.contact-list li {
  font-size: 0.85rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.footer-bottom {
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 1rem 1.5rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  font-size: 0.8rem;
  max-width: 1280px;
  margin: 0 auto;
  color: #94a3b8;
}

.footer-bottom a {
  margin-left: 1rem;
}

.container {
  max-width: 1280px;
  margin: 0 auto;
  padding-left: 1.5rem;
  padding-right: 1.5rem;
}

.btn-sm {
  padding: 0.4rem 0.9rem;
  font-size: 0.82rem;
  border-radius: 8px;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.d-block {
  display: block;
  width: fit-content;
}

@media (max-width: 960px) {
  .menu-toggle {
    display: block;
  }

  .main-nav {
    position: fixed;
    top: 56px;
    left: 0;
    right: 0;
    background: #fff;
    flex-direction: column;
    align-items: flex-start;
    padding: 1rem 1.5rem;
    gap: 0.9rem;
    border-bottom: 1px solid var(--border);
    box-shadow: 0 12px 24px rgba(15, 23, 42, 0.08);
    display: none;
  }

  .main-nav.open {
    display: flex;
  }

  .nav-cta {
    margin-left: 0;
    padding-left: 0;
    border-left: none;
    flex-wrap: wrap;
  }
}
</style>
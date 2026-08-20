<template>
  <div class="Home">
    <section class="hero">
      <div class="hero-content">
        <h1 class="hero-title">{{ hospital.hospital_name || 'Smart Hospital' }}</h1>
        <p class="hero-tagline">
          {{ hospital.hospital_tagline || 'Committed to patient-first healthcare.' }}
        </p>
        <div class="hero-actions">
          <RouterLink to="/book-appointment" class="btn btn-primary hero-btn">
            <i class="bi bi-calendar-plus" aria-hidden="true"></i> Book Appointment
          </RouterLink>
          <RouterLink to="/doctors" class="btn hero-btn hero-btn-outline">Meet Our Doctors</RouterLink>
        </div>
      </div>
      <div v-if="hospital.hospital_logo" class="hero-logo">
        <img :src="hospital.hospital_logo" :alt="hospital.hospital_name" />
      </div>
    </section>

    <div class="container">
      <AppLoader v-if="loading" text="Loading..." />

      <template v-else>
        <section v-if="hasStats" class="stats-strip">
          <div class="stat-item">
            <div class="stat-item-icon blue"><i class="bi bi-person-badge" aria-hidden="true"></i></div>
            <div>
              <span class="stat-item-value">{{ stats.doctors || 0 }}</span>
              <span class="stat-item-label">Expert Doctors</span>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-item-icon green"><i class="bi bi-diagram-3" aria-hidden="true"></i></div>
            <div>
              <span class="stat-item-value">{{ stats.departments || 0 }}</span>
              <span class="stat-item-label">Departments</span>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-item-icon purple"><i class="bi bi-heart-pulse" aria-hidden="true"></i></div>
            <div>
              <span class="stat-item-value">{{ stats.services || 0 }}</span>
              <span class="stat-item-label">Medical Services</span>
            </div>
          </div>
          <div class="stat-item">
            <div class="stat-item-icon orange"><i class="bi bi-newspaper" aria-hidden="true"></i></div>
            <div>
              <span class="stat-item-value">{{ stats.articles || 0 }}</span>
              <span class="stat-item-label">Health Articles</span>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div>
              <h2 class="section-title">Our Departments</h2>
              <p class="section-sub">Specialized care across every field of medicine.</p>
            </div>
            <RouterLink to="/departments" class="section-link">View all <i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
          </div>

          <div v-if="departments.length" class="grid grid-3">
            <RouterLink
              v-for="dept in departments"
              :key="dept.id"
              :to="`/departments/${dept.id}`"
              class="card card-hover dept-card"
            >
              <div class="dept-icon" :style="dept.color ? { background: dept.color } : {}">
                <i :class="dept.icon || 'bi bi-diagram-3'" aria-hidden="true"></i>
              </div>
              <h3 class="dept-name">{{ dept.name }}</h3>
              <p class="dept-desc">{{ dept.description }}</p>
              <span class="dept-link">Learn more <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
            </RouterLink>
          </div>
          <div v-else class="card empty-state">
            <i class="bi bi-diagram-3" aria-hidden="true"></i>
            <h4>No departments yet</h4>
            <p>Department information will appear here once available.</p>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div>
              <h2 class="section-title">Meet Our Doctors</h2>
              <p class="section-sub">Experienced specialists ready to care for you.</p>
            </div>
            <RouterLink to="/doctors" class="section-link">View all <i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
          </div>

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
              <div class="doctor-footer">
                <span class="doctor-fee">{{ formatCurrency(doc.consultation_fee) }}</span>
                <span class="doctor-link">View profile <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
              </div>
            </RouterLink>
          </div>
          <div v-else class="card empty-state">
            <i class="bi bi-person-badge" aria-hidden="true"></i>
            <h4>No doctors available</h4>
            <p>Our team of doctors will be listed here soon.</p>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div>
              <h2 class="section-title">Our Services</h2>
              <p class="section-sub">Comprehensive medical care under one roof.</p>
            </div>
            <RouterLink to="/services" class="section-link">View all <i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
          </div>

          <div v-if="services.length" class="grid grid-3">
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
              <span class="dept-link">Learn more <i class="bi bi-arrow-right" aria-hidden="true"></i></span>
            </RouterLink>
          </div>
          <div v-else class="card empty-state">
            <i class="bi bi-heart-pulse" aria-hidden="true"></i>
            <h4>No services yet</h4>
            <p>Services will be listed here once available.</p>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div>
              <h2 class="section-title">Health Articles</h2>
              <p class="section-sub">Latest insights and tips from our specialists.</p>
            </div>
            <RouterLink to="/health-articles" class="section-link">View all <i class="bi bi-arrow-right" aria-hidden="true"></i></RouterLink>
          </div>

          <div v-if="articles.length" class="grid grid-3">
            <RouterLink
              v-for="article in latestArticles"
              :key="article.id"
              :to="`/health-articles/${article.slug || article.id}`"
              class="card card-hover article-card"
            >
              <div class="article-cover" v-if="article.image">
                <img :src="article.image" :alt="article.title" />
              </div>
              <div class="article-cover article-cover-fallback" v-else>
                <i class="bi bi-newspaper" aria-hidden="true"></i>
              </div>
              <div class="article-body">
                <span class="badge badge-primary" v-if="article.category">{{ article.category }}</span>
                <h3 class="article-title">{{ article.title }}</h3>
                <p class="article-excerpt">{{ article.excerpt }}</p>
                <div class="article-meta">
                  <span><i class="bi bi-person" aria-hidden="true"></i> {{ article.author || 'Hospital' }}</span>
                  <span><i class="bi bi-calendar" aria-hidden="true"></i> {{ formatDate(article.published_at) }}</span>
                </div>
              </div>
            </RouterLink>
          </div>
          <div v-else class="card empty-state">
            <i class="bi bi-newspaper" aria-hidden="true"></i>
            <h4>No articles yet</h4>
            <p>Health articles will be published here soon.</p>
          </div>
        </section>
      </template>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'
import { formatCurrency, formatDate, getInitials } from '../../utils/formatters'

const publicStore = usePublicStore()
const toast = useToast()

const { hospital, stats, departments, doctors, services, articles, loading } = storeToRefs(publicStore)

const hasStats = computed(() => Object.keys(stats.value).length > 0)
const latestArticles = computed(() => articles.value.slice(0, 3))

if (!articles.value.length && !loading.value) {
  publicStore.fetchHome().catch((e) => toast.error(e.message))
}
</script>

<style scoped>
.container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 1.5rem;
}

.hero {
  background: var(--primary-gradient);
  padding: 4.5rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 3rem;
  flex-wrap: wrap;
}

.hero-content {
  max-width: 620px;
  text-align: center;
  flex: 1;
  min-width: 280px;
}

.hero-title {
  color: #fff;
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.hero-tagline {
  color: rgba(255, 255, 255, 0.85);
  font-size: 1.05rem;
  margin: 0.9rem auto 1.8rem;
  max-width: 520px;
  line-height: 1.6;
}

.hero-actions {
  display: flex;
  justify-content: center;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.hero-btn {
  height: 46px;
  padding: 0 1.5rem;
  font-size: 14.5px;
  border-radius: 10px;
}

.hero-btn-outline {
  background: rgba(255, 255, 255, 0.14);
  border: 1px solid rgba(255, 255, 255, 0.45);
  color: #fff;
}

.hero-btn-outline:hover {
  background: #fff;
  color: var(--primary-dark);
}

.hero-logo {
  width: 180px;
  height: 180px;
  background: #fff;
  border-radius: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 20px 40px rgba(15, 23, 42, 0.25);
  padding: 1.25rem;
  flex-shrink: 0;
}

.hero-logo img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.stats-strip {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow);
  padding: 1.5rem;
  margin-top: -2.5rem;
  position: relative;
  z-index: 2;
}

.stat-item {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.5rem 0.75rem;
}

.stat-item-icon {
  width: 48px;
  height: 48px;
  min-width: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.2rem;
}

.stat-item-icon.blue { background: var(--primary); }
.stat-item-icon.green { background: var(--success); }
.stat-item-icon.purple { background: var(--purple); }
.stat-item-icon.orange { background: var(--warning); }

.stat-item-value {
  display: block;
  font-size: 1.6rem;
  font-weight: 800;
  color: var(--text-strong);
  line-height: 1.1;
}

.stat-item-label {
  font-size: 0.82rem;
  color: var(--text-secondary);
  font-weight: 500;
}

.section {
  margin: 2.75rem 0;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.25rem;
  flex-wrap: wrap;
}

.section-title {
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: -0.02em;
}

.section-sub {
  color: var(--text-secondary);
  margin: 0.25rem 0 0;
  font-size: 0.9rem;
}

.section-link {
  font-size: 0.85rem;
  font-weight: 600;
  white-space: nowrap;
}

.dept-card,
.service-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  text-decoration: none;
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
  margin-bottom: 0.35rem;
}

.dept-name,
.service-name {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-strong);
}

.dept-desc,
.service-desc {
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

.doctor-card {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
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

.article-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  text-decoration: none;
}

.article-cover {
  height: 160px;
  overflow: hidden;
  flex-shrink: 0;
}

.article-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.article-cover-fallback {
  background: var(--primary-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.4rem;
  color: var(--primary);
}

.article-body {
  padding: 1.25rem 1.4rem 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.article-title {
  font-size: 1rem;
  font-weight: 700;
  color: var(--text-strong);
  line-height: 1.4;
}

.article-excerpt {
  color: var(--text-secondary);
  font-size: 0.84rem;
  line-height: 1.55;
  margin: 0;
  flex: 1;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  font-size: 0.78rem;
  color: var(--text-muted);
  flex-wrap: wrap;
}

.article-meta i {
  margin-right: 0.3rem;
}
</style>

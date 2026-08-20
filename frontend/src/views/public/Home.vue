<template>
  <div class="landing-page">
    <!-- ===== HERO ===== -->
    <section class="hero">
      <video class="hero__video" autoplay muted loop playsinline preload="auto" aria-hidden="true">
        <source src="/video/hero.mp4" type="video/mp4" />
        {{ t('publicViews.home.videoUnsupported') }}
      </video>
      <div class="hero__video-overlay"></div>
      <div class="hero__bg"></div>
      <div class="hero__glow hero__glow--1"></div>
      <div class="hero__glow hero__glow--2"></div>
      <div class="hero__glow hero__glow--3"></div>

      <div class="hero__inner">
        <div class="hero__content">
          <span class="hero__badge">
            <span class="hero__badge-dot"></span>
            {{ t('publicViews.home.badge') }}
          </span>

          <h1 class="hero__title">
            {{ t('publicViews.home.heroTitle1') }}
            <span class="hero__highlight">{{ t('publicViews.home.heroHighlight') }}</span>{{ t('publicViews.home.heroTitle2') }}
          </h1>

          <p class="hero__description">
            {{ t('publicViews.home.heroDescription') }}
          </p>

          <div class="hero__actions">
            <RouterLink to="/book-appointment" class="btn-primary hero__btn-primary">
              {{ t('publicViews.home.bookAppointment') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </RouterLink>
            <RouterLink to="/doctors" class="btn-secondary hero__btn-secondary">
              {{ t('publicViews.home.findDoctor') }} <i class="bi bi-person-badge" aria-hidden="true"></i>
            </RouterLink>
          </div>

          <dl class="hero__stats">
            <div v-for="stat in stats" :key="stat.label">
              <dt class="hero__stat-value">{{ stat.value }}</dt>
              <dd class="hero__stat-label">{{ stat.label }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <!-- ===== FEATURES ===== -->
    <section class="features">
      <div class="features__inner">
        <div v-for="feature in features" :key="feature.title" class="feature-card">
          <span class="feature-card__icon" :class="feature.color">
            <i :class="feature.icon" aria-hidden="true"></i>
          </span>
          <div>
            <h3 class="feature-card__title">{{ feature.title }}</h3>
            <p class="feature-card__text">{{ feature.text }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- ===== SERVICES ===== -->
    <section class="services">
      <div class="services__header">
        <div>
          <span class="section-kicker">{{ t('publicViews.home.servicesKicker') }}</span>
          <h2 class="section-title">{{ t('publicViews.home.servicesTitle') }}</h2>
          <p class="section-desc">{{ t('publicViews.home.servicesDesc') }}</p>
        </div>
        <RouterLink to="/services" class="section-link">
          {{ t('publicViews.home.viewAllServices') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </RouterLink>
      </div>

      <div class="services__grid">
        <ServiceCard v-for="service in featuredServices" :key="service.id" :service="service" />
      </div>
    </section>

    <!-- ===== DOCTORS ===== -->
    <section class="doctors">
      <div class="doctors__inner">
        <div class="doctors__header">
          <div>
            <span class="section-kicker">{{ t('publicViews.home.doctorsKicker') }}</span>
            <h2 class="section-title">{{ t('publicViews.home.doctorsTitle') }}</h2>
            <p class="section-desc">{{ t('publicViews.home.doctorsDesc') }}</p>
          </div>
          <RouterLink to="/doctors" class="section-link">
            {{ t('publicViews.home.allDoctors') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>

        <div class="doctors__grid">
          <DoctorCard v-for="doctor in featuredDoctors" :key="doctor.id" :doctor="doctor" />
        </div>
      </div>
    </section>

    <!-- ===== ARTICLES ===== -->
    <section class="articles">
      <div class="articles__inner">
        <div class="articles__header">
          <div>
            <span class="section-kicker">{{ t('publicViews.home.articlesKicker') }}</span>
            <h2 class="section-title">{{ t('publicViews.home.articlesTitle') }}</h2>
            <p class="section-desc">{{ t('publicViews.home.articlesDesc') }}</p>
          </div>
          <RouterLink to="/health-articles" class="section-link">
            {{ t('publicViews.home.browseLibrary') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>

        <div class="articles__grid">
          <ArticleCard v-for="article in featuredArticles" :key="article.id" :article="article" />
        </div>
      </div>
    </section>

    <!-- ===== TESTIMONIALS ===== -->
    <section class="testimonials">
      <div class="testimonials__inner">
        <div class="testimonials__header">
          <span class="section-kicker">{{ t('publicViews.home.testimonialsKicker') }}</span>
          <h2 class="section-title">{{ t('publicViews.home.testimonialsTitle') }}</h2>
        </div>

        <div class="testimonials__grid">
          <figure v-for="t in testimonials" :key="t.name" class="testimonial-card">
            <div class="testimonial-card__stars">
              <i v-for="n in t.rating" :key="n" class="bi bi-star-fill" aria-hidden="true"></i>
            </div>
            <blockquote class="testimonial-card__text">“{{ t.text }}”</blockquote>
            <figcaption class="testimonial-card__author">
              <span class="testimonial-card__avatar" :class="t.color">{{ t.initials }}</span>
              <span>
                <span class="testimonial-card__name">{{ t.name }}</span>
                <span class="testimonial-card__role">{{ t.role }}</span>
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <!-- ===== CTA ===== -->
    <section class="cta">
      <div class="cta__inner">
        <div class="cta__bg"></div>
        <div class="cta__glow"></div>

        <div class="cta__content">
          <h2 class="cta__title">{{ t('publicViews.home.ctaTitle') }}</h2>
          <p class="cta__text">
            {{ t('publicViews.home.ctaText') }}
          </p>
        </div>

        <RouterLink to="/book-appointment" class="cta__btn">
          {{ t('publicViews.home.getStarted') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import ServiceCard from '@/components/public/services/ServiceCard.vue'
import DoctorCard from '@/components/public/doctors/DoctorCard.vue'
import ArticleCard from '@/components/public/articles/ArticleCard.vue'
import { doctors, healthArticles, services, testimonials } from '@/data/publicSite.js'

const { t } = useI18n()

// ── Data ──
const stats = computed(() => [
  { value: '24/7', label: t('publicViews.home.stats.emergency') },
  { value: '150+', label: t('publicViews.home.stats.specialists') },
  { value: '40k+', label: t('publicViews.home.stats.patients') },
])

const features = computed(() => [
  {
    title: t('publicViews.home.features.instantBooking'),
    icon: 'bi bi-calendar2-check',
    color: 'feature-card__icon--blue',
    text: t('publicViews.home.features.instantBookingText'),
  },
  {
    title: t('publicViews.home.features.fastResults'),
    icon: 'bi bi-speedometer2',
    color: 'feature-card__icon--teal',
    text: t('publicViews.home.features.fastResultsText'),
  },
  {
    title: t('publicViews.home.features.transparentPricing'),
    icon: 'bi bi-receipt',
    color: 'feature-card__icon--amber',
    text: t('publicViews.home.features.transparentPricingText'),
  },
  {
    title: t('publicViews.home.features.dataProtected'),
    icon: 'bi bi-shield-lock',
    color: 'feature-card__icon--violet',
    text: t('publicViews.home.features.dataProtectedText'),
  },
])

const featuredServices = services.map((s, i) => ({ ...s, id: i + 1 })).slice(0, 6)
const featuredDoctors = doctors.filter((d) => d.available).slice(0, 4)
const featuredArticles = healthArticles.slice(0, 3)
</script>

<style scoped>
/* ──────────────────────────────────────────────
   CSS VARIABLES
   ────────────────────────────────────────────── */
.landing-page {
  --navy: #0a1628;
  --teal-300: #5eead4;
  --teal-400: #2dd4bf;
  --teal-500: #14b8a6;
  --teal-600: #0d9488;
  --teal-700: #0f766e;
  --cyan-300: #67e8f9;
  --cyan-400: #22d3ee;
  --medical-50: #f0f7ff;
  --medical-100: #e0eefe;
  --medical-200: #baddfd;
  --medical-300: #7bbdfb;
  --medical-400: #4a9ff5;
  --medical-500: #2a7de1;
  --medical-600: #1a5fc7;
  --medical-700: #154ba0;

  --ink-50: #f6f7f9;
  --ink-100: #eceef2;
  --ink-200: #d5d9e2;
  --ink-300: #b0b7c6;
  --ink-400: #8791a8;
  --ink-500: #69748e;
  --ink-600: #525c77;
  --ink-700: #434b62;
  --ink-800: #3a4053;
  --ink-900: #2a2f3d;

  --amber-400: #fbbf24;
  --violet-50: #f5f3ff;
  --violet-600: #7c3aed;
  --teal-50: #f0fdfa;
  --amber-50: #fffbeb;

  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-display: 'Playfair Display', Georgia, serif;

  --shadow-sm: 0 1px 2px rgba(16, 24, 40, 0.05);
  --shadow-md: 0 4px 12px rgba(16, 24, 40, 0.08);
  --shadow-lg: 0 8px 32px rgba(16, 24, 40, 0.12);
  --shadow-xl: 0 16px 48px rgba(16, 24, 40, 0.16);
  --shadow-2xl: 0 24px 64px rgba(16, 24, 40, 0.2);

  --radius: 16px;
  --radius-sm: 12px;
  --radius-full: 9999px;

  --transition: 0.25s ease;
}

/* ──────────────────────────────────────────────
   DARK MODE OVERRIDES
   ────────────────────────────────────────────── */
.dark .landing-page {
  --ink-50: #0b1120;
  --ink-100: #111a2e;
  --ink-200: #1e293b;
  --ink-300: #334155;
  --ink-400: #64748b;
  --ink-500: #94a3b8;
  --ink-600: #cbd5e1;
  --ink-700: #e2e8f0;
  --ink-800: #f1f5f9;
  --ink-900: #f8fafc;
  --medical-50: rgba(42, 125, 225, 0.15);
  --teal-50: rgba(13, 148, 136, 0.15);
  --amber-50: rgba(245, 158, 11, 0.15);
  --violet-50: rgba(124, 58, 237, 0.15);
}

.dark .feature-card {
  background: #111a2e;
  border-color: #1e293b;
}

.dark .section-kicker {
  background: #1e293b;
  color: #7bbdfb;
}

.dark .section-link {
  color: #4a9ff5;
}

.dark .doctors {
  background: #0b1120;
}

.dark .testimonial-card {
  background: #111a2e;
  border-color: #1e293b;
}

.dark .testimonial-card__author {
  border-color: #1e293b;
}

/* ──────────────────────────────────────────────
   HERO
   ────────────────────────────────────────────── */
.hero {
  position: relative;
  overflow: hidden;
  background: var(--navy);
  min-height: 100vh;
  display: flex;
  align-items: center;
  padding: 6rem 1.5rem 4rem;
}

.hero__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  pointer-events: none;
}

.hero__video-overlay {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(
      ellipse 90% 75% at 50% 42%,
      rgba(10, 22, 40, 0.58) 0%,
      rgba(10, 22, 40, 0.38) 45%,
      transparent 75%
    ),
    linear-gradient(
      180deg,
      rgba(10, 22, 40, 0.66) 0%,
      rgba(10, 22, 40, 0.78) 45%,
      rgba(10, 22, 40, 0.9) 100%
    );
}

.hero__bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 80% 60% at 20% 20%, rgba(45, 212, 191, 0.08) 0%, transparent 70%),
    radial-gradient(ellipse 70% 50% at 80% 80%, rgba(42, 125, 225, 0.06) 0%, transparent 60%);
}

.hero__glow {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
  filter: blur(80px);
}

.hero__glow--1 {
  width: 24rem;
  height: 24rem;
  top: -6rem;
  left: -6rem;
  background: rgba(45, 212, 191, 0.12);
}

.hero__glow--2 {
  width: 30rem;
  height: 30rem;
  bottom: -8rem;
  right: -4rem;
  background: rgba(42, 125, 225, 0.10);
}

.hero__glow--3 {
  width: 20rem;
  height: 20rem;
  top: 40%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(34, 211, 238, 0.05);
}

.hero__inner {
  position: relative;
  max-width: 80rem;
  margin: 0 auto;
  width: 100%;
  display: grid;
  gap: 3rem;
  align-items: center;
  grid-template-columns: 1fr;
}

.hero__content {
  text-align: center;
}

.hero__badge {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.35rem 1rem 0.35rem 0.75rem;
  border-radius: var(--radius-full);
  font-size: 0.65rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: rgba(94, 234, 212, 0.9);
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(8px);
}

.hero__badge-dot {
  width: 0.4rem;
  height: 0.4rem;
  border-radius: 50%;
  background: var(--teal-300);
  animation: pulse-dot 1.8s ease-in-out infinite;
}

@keyframes pulse-dot {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.4;
    transform: scale(0.7);
  }
}

.hero__title {
  font-family: var(--font-display);
  font-size: clamp(2.2rem, 7vw, 3.8rem);
  font-weight: 800;
  line-height: 1.08;
  letter-spacing: -0.02em;
  color: #fff;
  margin: 1.25rem 0 0.75rem;
}

.hero__highlight {
  background: linear-gradient(135deg, var(--teal-300), var(--cyan-300));
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero__description {
  max-width: 32rem;
  margin: 0 auto;
  font-size: 1.05rem;
  font-weight: 500;
  line-height: 1.7;
  letter-spacing: 0.01em;
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 0 1px 16px rgba(10, 22, 40, 0.35), 0 1px 2px rgba(10, 22, 40, 0.25);
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
  margin-top: 2rem;
}

.hero__btn-primary,
.hero__btn-secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.75rem;
  border-radius: var(--radius-full);
  font-size: 0.875rem;
  font-weight: 700;
  text-decoration: none;
  transition: transform var(--transition), box-shadow var(--transition);
}

.hero__btn-primary {
  background: linear-gradient(135deg, var(--teal-400), var(--cyan-400));
  color: var(--navy);
  box-shadow: 0 4px 20px rgba(45, 212, 191, 0.3);
}

.hero__btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(45, 212, 191, 0.4);
}

.hero__btn-secondary {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(8px);
}

.hero__btn-secondary:hover {
  background: rgba(255, 255, 255, 0.16);
  transform: translateY(-2px);
}

.hero__stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
  max-width: 24rem;
  margin: 2.5rem auto 0;
  padding-top: 2rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.hero__stat-value {
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 800;
  color: #fff;
  letter-spacing: -0.02em;
}

.hero__stat-label {
  font-size: 0.65rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: rgba(255, 255, 255, 0.66);
  margin-top: 0.1rem;
}

/* ──────────────────────────────────────────────
   FEATURES
   ────────────────────────────────────────────── */
.features {
  max-width: 80rem;
  margin: 0 auto;
  padding: 2.5rem 1.5rem 0;
  width: 100%;
}

.features__inner {
  display: grid;
  gap: 1rem;
  grid-template-columns: 1fr;
}

.feature-card {
  display: flex;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.25rem 1.25rem 1.25rem 1.5rem;
  background: #fff;
  border: 1px solid var(--ink-100);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition), transform var(--transition);
}

.feature-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.feature-card__icon {
  display: grid;
  place-items: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: var(--radius-sm);
  font-size: 1.1rem;
  flex-shrink: 0;
}

.feature-card__icon--blue {
  background: var(--medical-50);
  color: var(--medical-600);
}
.feature-card__icon--teal {
  background: var(--teal-50);
  color: var(--teal-600);
}
.feature-card__icon--amber {
  background: var(--amber-50);
  color: #d97706;
}
.feature-card__icon--violet {
  background: var(--violet-50);
  color: var(--violet-600);
}

.feature-card__title {
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--ink-900);
  margin: 0 0 0.1rem 0;
}

.feature-card__text {
  font-size: 0.8rem;
  line-height: 1.5;
  color: var(--ink-500);
  margin: 0;
}

/* ──────────────────────────────────────────────
   SECTION COMMON
   ────────────────────────────────────────────── */
.section-kicker {
  display: inline-block;
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--medical-600);
  background: var(--medical-50);
  padding: 0.15rem 0.75rem;
  border-radius: var(--radius-full);
}

.section-title {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 3.5vw, 2.25rem);
  font-weight: 800;
  color: var(--ink-900);
  margin: 0.4rem 0 0.2rem;
  line-height: 1.2;
}

.section-desc {
  font-size: 0.95rem;
  color: var(--ink-500);
  max-width: 32rem;
  margin: 0;
  line-height: 1.6;
}

.section-link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--medical-600);
  text-decoration: none;
  transition: gap var(--transition);
  white-space: nowrap;
}

.section-link:hover {
  gap: 0.75rem;
}

/* ──────────────────────────────────────────────
   SERVICES
   ────────────────────────────────────────────── */
.services,
.articles {
  max-width: 80rem;
  margin: 0 auto;
  padding: 3rem 1.5rem;
  width: 100%;
}

.services__header,
.articles__header,
.doctors__header,
.testimonials__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem 1.5rem;
}

.services__grid,
.articles__grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: 1fr;
  margin-top: 2rem;
}

/* ──────────────────────────────────────────────
   DOCTORS
   ────────────────────────────────────────────── */
.doctors {
  background: var(--medical-50);
  padding: 3rem 1.5rem;
}

.doctors__inner {
  max-width: 80rem;
  margin: 0 auto;
  width: 100%;
}

.doctors__grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: 1fr;
  margin-top: 2rem;
}

/* ──────────────────────────────────────────────
   TESTIMONIALS
   ────────────────────────────────────────────── */
.testimonials {
  max-width: 80rem;
  margin: 0 auto;
  padding: 3rem 1.5rem;
  width: 100%;
}

.testimonials__grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: 1fr;
  margin-top: 2rem;
}

.testimonial-card {
  display: flex;
  flex-direction: column;
  padding: 1.5rem;
  background: #fff;
  border: 1px solid var(--ink-100);
  border-radius: var(--radius);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition), transform var(--transition);
  height: 100%;
}

.testimonial-card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.testimonial-card__stars {
  display: flex;
  gap: 0.1rem;
  color: var(--amber-400);
  font-size: 0.85rem;
}

.testimonial-card__text {
  flex: 1;
  margin: 0.75rem 0 0;
  font-size: 0.9rem;
  line-height: 1.7;
  color: var(--ink-600);
}

.testimonial-card__author {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--ink-100);
}

.testimonial-card__avatar {
  display: grid;
  place-items: center;
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  font-size: 0.7rem;
  font-weight: 800;
  color: #fff;
  flex-shrink: 0;
}

.testimonial-card__name {
  display: block;
  font-size: 0.85rem;
  font-weight: 700;
  color: var(--ink-900);
}

.testimonial-card__role {
  display: block;
  font-size: 0.7rem;
  color: var(--ink-400);
}

/* ──────────────────────────────────────────────
   CTA
   ────────────────────────────────────────────── */
.cta {
  max-width: 80rem;
  margin: 0 auto;
  padding: 0 1.5rem 3rem;
  width: 100%;
}

.cta__inner {
  position: relative;
  overflow: hidden;
  padding: 2.5rem 2rem;
  border-radius: 24px;
  background: linear-gradient(135deg, var(--medical-700), var(--teal-700));
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
}

.cta__bg {
  position: absolute;
  inset: 0;
  background:
    radial-gradient(ellipse 60% 50% at 30% 20%, rgba(255, 255, 255, 0.06) 0%, transparent 70%),
    radial-gradient(ellipse 50% 40% at 80% 80%, rgba(45, 212, 191, 0.08) 0%, transparent 60%);
}

.cta__glow {
  position: absolute;
  width: 20rem;
  height: 20rem;
  top: -6rem;
  right: -6rem;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.04);
  filter: blur(60px);
  pointer-events: none;
}

.cta__content {
  position: relative;
  flex: 1;
  min-width: 200px;
}

.cta__title {
  font-family: var(--font-display);
  font-size: clamp(1.4rem, 3vw, 2rem);
  font-weight: 800;
  color: #fff;
  margin: 0;
}

.cta__text {
  font-size: 0.9rem;
  line-height: 1.6;
  color: rgba(255, 255, 255, 0.75);
  margin: 0.25rem 0 0;
  max-width: 28rem;
}

.cta__btn {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 2rem;
  border-radius: var(--radius-full);
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--medical-700);
  background: #fff;
  text-decoration: none;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  transition: transform var(--transition), box-shadow var(--transition);
  white-space: nowrap;
}

.cta__btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
}

/* ──────────────────────────────────────────────
   RESPONSIVE
   ────────────────────────────────────────────── */
@media (min-width: 640px) {
  .features__inner {
    grid-template-columns: 1fr 1fr;
  }

  .services__grid,
  .articles__grid,
  .doctors__grid {
    grid-template-columns: 1fr 1fr;
  }

  .testimonials__grid {
    grid-template-columns: 1fr 1fr;
  }

  .hero__inner {
    gap: 4rem;
  }

  .cta__inner {
    padding: 3rem 2.5rem;
  }
}

@media (min-width: 768px) {
  .hero {
    padding: 8rem 2.5rem 6rem;
    min-height: 90vh;
  }

  .hero__inner {
    gap: 3rem;
  }

  .hero__content {
    text-align: center;
  }

  .hero__description {
    margin: 0 auto;
  }

  .hero__actions {
    justify-content: center;
  }

  .hero__stats {
    margin: 2.5rem auto 0;
  }

  .features {
    padding: 3rem 2.5rem 0;
  }

  .services,
  .articles,
  .testimonials {
    padding: 4rem 2.5rem;
  }

  .doctors {
    padding: 4rem 2.5rem;
  }
}

@media (min-width: 1024px) {
  .services__grid,
  .articles__grid {
    grid-template-columns: repeat(3, 1fr);
  }

  .doctors__grid {
    grid-template-columns: repeat(4, 1fr);
  }

  .testimonials__grid {
    grid-template-columns: repeat(4, 1fr);
  }

  .features__inner {
    grid-template-columns: repeat(4, 1fr);
  }

  .hero__inner {
    gap: 4rem;
  }

  .hero {
    padding: 8rem 3rem 5rem;
  }

  .cta__inner {
    padding: 3.5rem 3.5rem;
    border-radius: 28px;
  }
}

@media (min-width: 1280px) {
  .hero {
    padding: 9rem 4rem 6rem;
  }

  .hero__inner {
    gap: 5rem;
  }
}

/* ──────────────────────────────────────────────
   UTILITY / ACCESSIBILITY
   ────────────────────────────────────────────── */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

@media (max-width: 480px) {
  .hero__video-overlay {
    background:
      radial-gradient(
        ellipse 110% 80% at 50% 42%,
        rgba(10, 22, 40, 0.68) 0%,
        rgba(10, 22, 40, 0.5) 50%,
        transparent 78%
      ),
      linear-gradient(
        180deg,
        rgba(10, 22, 40, 0.72) 0%,
        rgba(10, 22, 40, 0.84) 45%,
        rgba(10, 22, 40, 0.94) 100%
      );
  }

  .hero__actions {
    flex-direction: column;
    align-items: stretch;
  }

  .hero__btn-primary,
  .hero__btn-secondary {
    justify-content: center;
    width: 100%;
  }

  .cta__btn {
    width: 100%;
    justify-content: center;
  }

  .cta__inner {
    flex-direction: column;
    text-align: center;
    padding: 2rem 1.5rem;
  }

  .cta__text {
    margin: 0.25rem auto 0;
  }

  .feature-card {
    padding: 1rem;
    gap: 0.75rem;
  }

  .testimonial-card {
    padding: 1.25rem;
  }
}
</style>
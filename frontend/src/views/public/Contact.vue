<template>
  <div class="contact-page">
    <!-- ===== PAGE HERO ===== -->
    <PageHero
      :kicker="t('publicViews.contact.kicker')"
      :title="t('publicViews.contact.title')"
      :description="t('publicViews.contact.description')"
      :crumbs="[{ label: t('publicViews.contact.crumb') }]"
    />

    <!-- ===== MAIN SECTION ===== -->
    <section class="contact-section">
      <div class="contact-grid">
        <!-- ===== CONTACT FORM ===== -->
        <form class="contact-form" @submit.prevent="submit">
          <div class="form-card">
            <h2 class="form-card__title">{{ t('publicViews.contact.formTitle') }}</h2>
            <p class="form-card__subtitle">{{ t('publicViews.contact.formSubtitle') }}</p>

            <div class="form-grid">
              <!-- Full name -->
              <div class="form-group">
                <label class="form-label" for="contactName">{{ t('publicViews.contact.fullName') }}</label>
                <input
                  id="contactName"
                  v-model="form.name"
                  type="text"
                  required
                  :placeholder="t('publicViews.contact.namePlaceholder')"
                  class="form-input"
                />
              </div>

              <!-- Email -->
              <div class="form-group">
                <label class="form-label" for="contactEmail">{{ t('publicViews.contact.email') }}</label>
                <input
                  id="contactEmail"
                  v-model="form.email"
                  type="email"
                  required
                  :placeholder="t('publicViews.contact.emailPlaceholder')"
                  class="form-input"
                />
              </div>

              <!-- Subject -->
              <div class="form-group form-group--full">
                <label class="form-label" for="contactSubject">{{ t('publicViews.contact.subject') }}</label>
                <select
                  id="contactSubject"
                  v-model="form.subject"
                  class="form-input form-select"
                >
                  <option value="General enquiry">{{ t('publicViews.contact.subjectGeneral') }}</option>
                  <option value="Appointments">{{ t('publicViews.contact.subjectAppointments') }}</option>
                  <option value="Billing & insurance">{{ t('publicViews.contact.subjectBilling') }}</option>
                  <option value="Prescriptions">{{ t('publicViews.contact.subjectPrescriptions') }}</option>
                  <option value="Feedback">{{ t('publicViews.contact.subjectFeedback') }}</option>
                </select>
              </div>

              <!-- Message -->
              <div class="form-group form-group--full">
                <label class="form-label" for="contactMessage">{{ t('publicViews.contact.message') }}</label>
                <textarea
                  id="contactMessage"
                  v-model="form.message"
                  rows="5"
                  required
                  :placeholder="t('publicViews.contact.messagePlaceholder')"
                  class="form-input form-textarea"
                ></textarea>
              </div>
            </div>

            <div class="form-actions">
              <button type="submit" class="btn-submit">
                {{ t('publicViews.contact.send') }} <i class="bi bi-send" aria-hidden="true"></i>
              </button>
              <p v-if="sent" class="form-success">
                <i class="bi bi-check-circle-fill" aria-hidden="true"></i>
                {{ t('publicViews.contact.success') }}
              </p>
            </div>
          </div>
        </form>

        <!-- ===== SIDEBAR ===== -->
        <aside class="contact-sidebar">
          <!-- Hospital address -->
          <div class="sidebar-card">
            <h3 class="sidebar-card__title">{{ t('publicViews.contact.addressTitle') }}</h3>
            <div class="sidebar-info">
              <p class="sidebar-info__item">
                <i class="bi bi-geo-alt" aria-hidden="true"></i>
                <span>
                  {{ hospitalAddress.line1 }}<br />
                  {{ hospitalAddress.line2 }} · {{ hospitalAddress.city }}, {{ hospitalAddress.zip }}
                </span>
              </p>
              <p class="sidebar-info__item">
                <i class="bi bi-telephone" aria-hidden="true"></i>
                {{ hospitalAddress.phone }}
              </p>
              <p class="sidebar-info__item">
                <i class="bi bi-envelope" aria-hidden="true"></i>
                {{ hospitalAddress.email }}
              </p>
              <p class="sidebar-info__item">
                <i class="bi bi-clock" aria-hidden="true"></i>
                {{ hospitalAddress.hours }}
              </p>
            </div>
            <RouterLink to="/location" class="sidebar-link">
              {{ t('publicViews.contact.getDirections') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
            </RouterLink>
          </div>

          <!-- Emergency -->
          <div class="sidebar-card sidebar-card--emergency">
            <h3 class="sidebar-card__title">{{ t('publicViews.contact.emergencyTitle') }}</h3>
            <p class="sidebar-card__text">
              {{ t('publicViews.contact.emergencyText') }}
            </p>
            <RouterLink to="/emergency" class="btn-emergency">
              <i class="bi bi-heart-pulse-fill" aria-hidden="true"></i>
              {{ t('publicViews.contact.emergencyContacts') }}
            </RouterLink>
          </div>
        </aside>
      </div>
    </section>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHero from '@/components/public/common/PageHero.vue'
import { hospitalAddress } from '@/data/publicSite.js'

const { t } = useI18n()

// ── State ──
const sent = ref(false)
const form = reactive({
  name: '',
  email: '',
  subject: 'General enquiry',
  message: '',
})

// ── Submit handler ──
const submit = () => {
  if (!form.name || !form.email || !form.message) return
  sent.value = true
  // Reset form
  form.name = ''
  form.email = ''
  form.subject = 'General enquiry'
  form.message = ''
  // Auto-hide success message after 5 seconds
  setTimeout(() => {
    sent.value = false
  }, 5000)
}
</script>

<style scoped>
/* ──────────────────────────────────────────────
   TYPOGRAPHY & COLORS (matching medical theme)
   ────────────────────────────────────────────── */
.contact-page {
  --medical-50: #f0f7ff;
  --medical-100: #e0eefe;
  --medical-200: #baddfd;
  --medical-300: #7bbdfb;
  --medical-400: #4a9ff5;
  --medical-500: #2a7de1;
  --medical-600: #1a5fc7;
  --medical-700: #154ba0;
  --medical-800: #143f84;
  --medical-900: #16376d;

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

  --red-50: #fef3f2;
  --red-600: #d92d20;
  --red-700: #b42318;

  --teal-700: #067647;

  --shadow-sm: 0 1px 2px rgba(16, 24, 40, 0.05);
  --shadow-md: 0 4px 12px rgba(16, 24, 40, 0.08);
  --shadow-lg: 0 8px 32px rgba(16, 24, 40, 0.12);

  --radius: 16px;
  --radius-sm: 12px;
  --radius-full: 9999px;

  --font-sans: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  --font-display: 'Playfair Display', Georgia, serif;

  --transition: 0.2s ease;
}

/* ──────────────────────────────────────────────
   SECTION LAYOUT
   ────────────────────────────────────────────── */
.contact-section {
  max-width: 80rem;
  margin: 0 auto;
  padding: 3rem 1.5rem 4rem;
  width: 100%;
}

.contact-grid {
  display: grid;
  gap: 2rem;
  grid-template-columns: 1fr;
}

@media (min-width: 1024px) {
  .contact-grid {
    grid-template-columns: 3fr 2fr;
    gap: 2.5rem;
  }
}

/* ──────────────────────────────────────────────
   FORM CARD
   ────────────────────────────────────────────── */
.form-card {
  background: #ffffff;
  border: 1px solid rgba(213, 217, 226, 0.7);
  border-radius: var(--radius);
  padding: 1.75rem 1.5rem;
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition);
}

@media (min-width: 640px) {
  .form-card {
    padding: 2rem 2.5rem;
  }
}

.form-card:hover {
  box-shadow: var(--shadow-md);
}

.form-card__title {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--ink-900);
  margin: 0 0 0.25rem 0;
}

.form-card__subtitle {
  font-size: 0.875rem;
  color: var(--ink-500);
  margin: 0 0 1.5rem 0;
}

/* ── Form grid ── */
.form-grid {
  display: grid;
  gap: 1.25rem;
  grid-template-columns: 1fr;
}

@media (min-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr 1fr;
  }
}

.form-group--full {
  grid-column: 1 / -1;
}

/* ── Form elements ── */
.form-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.04em;
  color: var(--ink-600);
  margin-bottom: 0.375rem;
}

.form-input {
  width: 100%;
  padding: 0.75rem 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  font-family: var(--font-sans);
  color: var(--ink-800);
  background: #ffffff;
  border: 1px solid var(--ink-200);
  border-radius: var(--radius-sm);
  outline: none;
  transition: border-color var(--transition), box-shadow var(--transition);
  appearance: none;
}

.form-input::placeholder {
  color: var(--ink-400);
  font-weight: 400;
}

.form-input:focus {
  border-color: var(--medical-500);
  box-shadow: 0 0 0 4px rgba(42, 125, 225, 0.15);
}

.form-select {
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='%2369748e' d='M6 8L1 3h10z'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 1rem center;
  padding-right: 2.5rem;
  cursor: pointer;
}

.form-select option {
  font-weight: 400;
}

.form-textarea {
  resize: vertical;
  min-height: 120px;
  font-family: var(--font-sans);
}

/* ── Form actions ── */
.form-actions {
  margin-top: 1.75rem;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem 1.5rem;
}

.btn-submit {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 2rem;
  font-size: 0.875rem;
  font-weight: 700;
  font-family: var(--font-sans);
  color: #ffffff;
  background: var(--medical-600);
  border: none;
  border-radius: var(--radius-sm);
  box-shadow: 0 4px 14px rgba(26, 95, 199, 0.3);
  transition: background var(--transition), transform var(--transition), box-shadow var(--transition);
  cursor: pointer;
}

.btn-submit:hover {
  background: var(--medical-700);
  box-shadow: 0 6px 20px rgba(26, 95, 199, 0.35);
  transform: translateY(-1px);
}

.btn-submit:active {
  transform: translateY(0);
}

.btn-submit i {
  font-size: 1.1em;
}

.form-success {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin: 0;
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--teal-700);
}

.form-success i {
  font-size: 1.1em;
}

/* ──────────────────────────────────────────────
   SIDEBAR
   ────────────────────────────────────────────── */
.contact-sidebar {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.sidebar-card {
  background: #ffffff;
  border: 1px solid rgba(213, 217, 226, 0.7);
  border-radius: var(--radius);
  padding: 1.5rem 1.5rem 1.75rem;
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition);
}

.sidebar-card:hover {
  box-shadow: var(--shadow-md);
}

.sidebar-card__title {
  font-family: var(--font-display);
  font-size: 0.875rem;
  font-weight: 800;
  color: var(--ink-900);
  margin: 0 0 0.25rem 0;
}

/* ── Address info ── */
.sidebar-info {
  margin-top: 0.75rem;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.sidebar-info__item {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  margin: 0;
  font-size: 0.875rem;
  color: var(--ink-600);
  line-height: 1.6;
}

.sidebar-info__item i {
  flex-shrink: 0;
  margin-top: 0.125rem;
  font-size: 1.1em;
  color: var(--medical-600);
}

.sidebar-info__item span {
  display: inline-block;
}

/* ── Sidebar link ── */
.sidebar-link {
  display: inline-flex;
  align-items: center;
  gap: 0.375rem;
  margin-top: 1.25rem;
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--medical-600);
  text-decoration: none;
  transition: gap var(--transition), color var(--transition);
}

.sidebar-link:hover {
  gap: 0.75rem;
  color: var(--medical-700);
}

.sidebar-link i {
  transition: transform var(--transition);
}

.sidebar-link:hover i {
  transform: translate(2px, -2px);
}

/* ── Emergency card ── */
.sidebar-card--emergency {
  border-color: #fecdca;
}

.sidebar-card--emergency .sidebar-card__title {
  color: var(--red-700);
}

.sidebar-card__text {
  margin: 0.5rem 0 0 0;
  font-size: 0.875rem;
  line-height: 1.7;
  color: var(--ink-500);
}

.btn-emergency {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1rem;
  padding: 0.625rem 1.5rem;
  font-size: 0.875rem;
  font-weight: 700;
  font-family: var(--font-sans);
  color: #ffffff;
  background: var(--red-600);
  border: none;
  border-radius: var(--radius-full);
  text-decoration: none;
  transition: background var(--transition), transform var(--transition);
}

.btn-emergency:hover {
  background: var(--red-700);
  transform: translateY(-1px);
}

.btn-emergency i {
  font-size: 1.1em;
}

/* ──────────────────────────────────────────────
   DARK MODE OVERRIDES
   ────────────────────────────────────────────── */
.dark .contact-page {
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
}

.dark .form-card {
  background: #111a2e;
  border-color: #1e293b;
}

.dark .form-input {
  background: #0b1120;
  border-color: #1e293b;
  color: #e2e8f0;
}

.dark .form-select option {
  background: #0b1120;
  color: #e2e8f0;
}

.dark .sidebar-card {
  background: #111a2e;
  border-color: #1e293b;
}

.dark .sidebar-card--emergency {
  border-color: rgba(254, 205, 202, 0.15);
}

/* ──────────────────────────────────────────────
   RESPONSIVE TWEAKS
   ────────────────────────────────────────────── */
@media (max-width: 480px) {
  .contact-section {
    padding: 1.5rem 1rem 2.5rem;
  }

  .form-card {
    padding: 1.25rem 1rem;
  }

  .form-grid {
    gap: 1rem;
  }

  .btn-submit {
    width: 100%;
    justify-content: center;
    padding: 0.875rem 1.5rem;
  }

  .form-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .sidebar-card {
    padding: 1.25rem 1rem 1.5rem;
  }

  .btn-emergency {
    width: 100%;
    justify-content: center;
  }
}

@media (min-width: 481px) and (max-width: 768px) {
  .contact-section {
    padding: 2rem 1.5rem 3rem;
  }

  .form-card {
    padding: 1.5rem 1.5rem 2rem;
  }
}

/* ──────────────────────────────────────────────
   ACCESSIBILITY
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

/* Focus-visible for keyboard nav */
.form-input:focus-visible,
.btn-submit:focus-visible,
.sidebar-link:focus-visible,
.btn-emergency:focus-visible {
  outline: 2px solid var(--medical-500);
  outline-offset: 2px;
}
</style>
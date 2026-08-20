<template>
  <footer class="mt-20 bg-medical-950 text-ink-200">
    <div class="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <!-- Emergency / contact strip -->
      <div class="flex flex-col gap-5 border-b border-white/10 py-7 sm:flex-row sm:items-center sm:justify-between">
        <div class="flex items-center gap-3.5">
          <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-red-500/10 text-red-400 ring-1 ring-red-400/25" aria-hidden="true">
            <i class="bi bi-telephone-plus-fill text-lg"></i>
          </span>
          <div>
            <p class="text-sm font-bold text-white">{{ t('public.footer.emergencyTitle') }}</p>
            <p class="text-xs text-ink-400">{{ t('public.footer.emergencySub') }}</p>
          </div>
        </div>
        <div class="flex flex-wrap items-center gap-x-10 gap-y-4">
          <a :href="`tel:${hospitalAddress.phone.replace(/[^+\d]/g, '')}`" class="group flex items-center gap-3">
            <span class="grid h-9 w-9 place-items-center rounded-lg bg-teal-500/10 text-teal-400 ring-1 ring-teal-400/20 transition group-hover:bg-teal-500 group-hover:text-white" aria-hidden="true">
              <i class="bi bi-telephone"></i>
            </span>
            <span>
              <span class="block text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">{{ t('public.footer.appointments') }}</span>
              <span class="block text-sm font-semibold text-white">{{ hospitalAddress.phone }}</span>
            </span>
          </a>
          <a :href="`mailto:${hospitalAddress.email}`" class="group flex items-center gap-3">
            <span class="grid h-9 w-9 place-items-center rounded-lg bg-teal-500/10 text-teal-400 ring-1 ring-teal-400/20 transition group-hover:bg-teal-500 group-hover:text-white" aria-hidden="true">
              <i class="bi bi-envelope"></i>
            </span>
            <span>
              <span class="block text-[10px] font-semibold uppercase tracking-[0.14em] text-ink-400">{{ t('public.footer.emailUs') }}</span>
              <span class="block text-sm font-semibold text-white">{{ hospitalAddress.email }}</span>
            </span>
          </a>
        </div>
      </div>

      <!-- Main columns -->
      <div class="grid gap-12 py-14 lg:grid-cols-12 lg:gap-8">
        <!-- Brand -->
        <div class="lg:col-span-4">
          <RouterLink to="/" class="flex items-center gap-2.5" aria-label="Smart Hospital home">
            <span class="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-lg shadow-teal-600/25">
              <i class="bi bi-heart-pulse-fill text-lg" aria-hidden="true"></i>
            </span>
            <span class="leading-tight">
              <span class="block font-display text-lg font-800 tracking-tight text-white"><span class="text-medical-300">Smart</span>Hospital</span>
              <span class="block text-[10px] font-semibold uppercase tracking-[0.14em] text-medical-300/70">{{ t('public.brand.tagline') }}</span>
            </span>
          </RouterLink>
          <p class="mt-5 max-w-sm text-sm leading-relaxed text-ink-300">
            {{ t('public.footer.description') }}
          </p>
          <div class="mt-6 flex items-center gap-2.5">
            <a v-for="social in socials" :key="social.label" :href="social.href" target="_blank" rel="noopener" :aria-label="social.label" class="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-ink-300 transition duration-200 hover:-translate-y-0.5 hover:border-teal-400 hover:bg-teal-500 hover:text-white">
              <i :class="social.icon" aria-hidden="true"></i>
            </a>
          </div>
        </div>

        <!-- Quick links -->
        <div class="grid gap-10 sm:grid-cols-2 lg:col-span-5">
          <nav aria-label="Patient links">
            <h3 class="text-xs font-bold uppercase tracking-[0.16em] text-medical-300">{{ t('public.footer.patients') }}</h3>
            <ul class="mt-5 space-y-3">
              <li v-for="link in patientLinks" :key="link.label">
                <RouterLink :to="link.to" class="group inline-flex items-center gap-1.5 text-sm text-ink-300 transition hover:text-white">
                  {{ t(link.label) }}
                  <i class="bi bi-arrow-right text-[10px] opacity-0 transition group-hover:opacity-100" aria-hidden="true"></i>
                </RouterLink>
              </li>
            </ul>
          </nav>
          <nav aria-label="Hospital links">
            <h3 class="text-xs font-bold uppercase tracking-[0.16em] text-medical-300">{{ t('public.footer.hospital') }}</h3>
            <ul class="mt-5 space-y-3">
              <li v-for="link in hospitalLinks" :key="link.label">
                <RouterLink :to="link.to" class="group inline-flex items-center gap-1.5 text-sm text-ink-300 transition hover:text-white">
                  {{ t(link.label) }}
                  <i class="bi bi-arrow-right text-[10px] opacity-0 transition group-hover:opacity-100" aria-hidden="true"></i>
                </RouterLink>
              </li>
            </ul>
          </nav>
        </div>

        <!-- Contact & newsletter -->
        <div class="lg:col-span-3">
          <h3 class="text-xs font-bold uppercase tracking-[0.16em] text-medical-300">{{ t('public.footer.visitUs') }}</h3>
          <ul class="mt-5 space-y-3.5 text-sm text-ink-300">
            <li class="flex items-start gap-2.5">
              <i class="bi bi-geo-alt mt-0.5 text-teal-400" aria-hidden="true"></i>
              <span>{{ hospitalAddress.line1 }},<br />{{ hospitalAddress.city }}, {{ hospitalAddress.zip }}</span>
            </li>
            <li class="flex items-center gap-2.5">
              <i class="bi bi-clock text-teal-400" aria-hidden="true"></i>
              <span>{{ hospitalAddress.hours }}</span>
            </li>
            <li class="flex items-center gap-2.5">
              <i class="bi bi-shield-check text-teal-400" aria-hidden="true"></i>
              <span>{{ t('public.footer.accredited') }}</span>
            </li>
          </ul>

          <h3 class="mt-8 text-xs font-bold uppercase tracking-[0.16em] text-medical-300">{{ t('public.footer.stayInformed') }}</h3>
          <p class="mt-3 text-sm text-ink-300">{{ t('public.footer.newsletter') }}</p>
          <form class="mt-4" @submit.prevent="subscribe">
            <div class="flex items-center gap-2 rounded-full border border-white/15 bg-white/5 p-1.5 transition focus-within:border-teal-400 focus-within:ring-2 focus-within:ring-teal-400/20">
              <i class="bi bi-envelope pl-3 text-ink-400" aria-hidden="true"></i>
              <input v-model="email" type="email" required :placeholder="t('public.footer.emailPlaceholder')" class="w-full min-w-0 bg-transparent text-sm text-white outline-none placeholder:text-ink-400" />
              <button type="submit" class="shrink-0 rounded-full bg-teal-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-teal-400" :aria-label="t('public.footer.join')">{{ t('public.footer.join') }}</button>
            </div>
          </form>
          <p v-if="subscribed" class="mt-3 flex items-center gap-1.5 text-xs font-semibold text-teal-300"><i class="bi bi-check-circle-fill" aria-hidden="true"></i> {{ t('public.footer.thanksSubscribed') }}</p>
        </div>
      </div>

      <!-- Legal bar -->
      <div class="flex flex-col items-center justify-between gap-4 border-t border-white/10 py-6 sm:flex-row">
        <p class="text-xs text-ink-400">{{ t('public.footer.rights', { year }) }}</p>
        <div class="flex flex-wrap items-center gap-x-6 gap-y-2">
          <RouterLink to="/privacy" class="text-xs text-ink-400 transition hover:text-white">{{ t('public.footer.privacy') }}</RouterLink>
          <RouterLink to="/terms" class="text-xs text-ink-400 transition hover:text-white">{{ t('public.footer.terms') }}</RouterLink>
          <RouterLink to="/location" class="text-xs text-ink-400 transition hover:text-white">{{ t('public.footer.locations') }}</RouterLink>
          <RouterLink to="/insurance" class="text-xs text-ink-400 transition hover:text-white">{{ t('public.footer.insurance') }}</RouterLink>
        </div>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { hospitalAddress } from '../../../data/publicSite.js'

const { t } = useI18n()
const year = new Date().getFullYear()
const email = ref('')
const subscribed = ref(false)

const socials = [
  { label: 'Facebook', href: 'https://facebook.com', icon: 'bi bi-facebook' },
  { label: 'Instagram', href: 'https://instagram.com', icon: 'bi bi-instagram' },
  { label: 'X (Twitter)', href: 'https://x.com', icon: 'bi bi-twitter-x' },
  { label: 'LinkedIn', href: 'https://linkedin.com', icon: 'bi bi-linkedin' },
]

const patientLinks = [
  { label: 'public.footer.links.bookAppointment', to: '/book-appointment' },
  { label: 'public.footer.links.myAppointments', to: '/appointments' },
  { label: 'public.footer.links.findDoctor', to: '/doctors' },
  { label: 'public.footer.links.onlinePharmacy', to: '/pharmacy' },
  { label: 'public.footer.links.labResults', to: '/laboratory' },
  { label: 'public.footer.links.doctorSchedule', to: '/doctor-schedule' },
]

const hospitalLinks = [
  { label: 'public.footer.links.ourServices', to: '/services' },
  { label: 'public.footer.links.departments', to: '/departments' },
  { label: 'public.footer.links.healthLibrary', to: '/health-articles' },
  { label: 'public.footer.links.faqs', to: '/faqs' },
  { label: 'public.footer.links.emergencyContacts', to: '/emergency' },
  { label: 'public.footer.links.locationDirections', to: '/location' },
]

const subscribe = () => {
  if (!email.value) return
  subscribed.value = true
  email.value = ''
}
</script>
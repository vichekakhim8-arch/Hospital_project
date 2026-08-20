<template>
  <div>
    <PageHero
      :kicker="t('publicComponents.doctorDetails.kicker')"
      :title="doctor ? doctor.name : t('publicComponents.doctorDetails.notFoundTitle')"
      :description="doctor ? `${doctor.role} · ${doctor.department}` : t('publicComponents.doctorDetails.notFoundDescription')"
      :crumbs="[{ label: t('publicComponents.doctorDetails.doctors'), to: '/doctors' }, { label: doctor ? doctor.name : t('publicComponents.doctorDetails.details') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div v-if="doctor" class="grid gap-8 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div class="flex flex-wrap items-center gap-4">
              <div class="grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br text-xl font-800 text-white shadow-lg shadow-ink-900/10" :class="doctor.color">
                {{ doctor.initials }}
              </div>
              <div class="min-w-0 flex-1">
                <h2 class="font-display text-2xl font-800 text-ink-900 dark:text-slate-100">{{ doctor.name }}</h2>
                <p class="text-sm font-semibold text-medical-700 dark:text-medical-400">{{ doctor.role }}</p>
                <div class="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500 dark:text-slate-400">
                  <span class="flex items-center gap-1"><i class="bi bi-star-fill text-amber-400" aria-hidden="true"></i> {{ doctor.rating.toFixed(1) }} {{ t('publicComponents.doctorDetails.reviews', { count: doctor.reviews }) }}</span>
                  <span class="flex items-center gap-1"><i class="bi bi-briefcase text-teal-600 dark:text-teal-400" aria-hidden="true"></i> {{ t('publicComponents.doctorDetails.yearsExperience', { years: doctor.experience }) }}</span>
                </div>
              </div>
              <span
                class="rounded-full px-3 py-1.5 text-xs font-bold uppercase tracking-wide"
                :class="doctor.available ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-ink-100 text-ink-500 dark:bg-slate-800 dark:text-slate-400'"
              >
                {{ doctor.available ? t('publicComponents.doctorDetails.available') : t('publicComponents.doctorDetails.booked') }}
              </span>
            </div>

            <h3 class="mt-8 font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.doctorDetails.about') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-600 dark:text-slate-300">{{ doctor.bio }} {{ t('publicComponents.doctorDetails.aboutText', { firstName: doctor.name.split(' ')[1] || doctor.name.split(' ')[0] }) }}</p>

            <h3 class="mt-8 font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.doctorDetails.visitFee') }}</h3>
            <div class="mt-3 flex items-baseline gap-2">
              <span class="font-display text-3xl font-800 text-ink-900 dark:text-slate-100">${{ doctor.price }}</span>
              <span class="text-sm text-ink-400 dark:text-slate-400">{{ t('publicComponents.doctorDetails.perConsultation') }}</span>
            </div>
            <p class="mt-1 text-xs text-ink-400 dark:text-slate-400"><i class="bi bi-shield-check me-1 text-teal-600 dark:text-teal-400" aria-hidden="true"></i> {{ t('publicComponents.doctorDetails.insuranceNote') }}</p>
          </div>

          <div class="mt-6 rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <h3 class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.doctorDetails.availability') }}</h3>
            <DoctorSchedule :doctor-id="doctor.id" compact />
          </div>
        </div>

        <aside class="lg:col-span-1">
          <div class="sticky top-24 space-y-6">
            <div class="rounded-2xl bg-gradient-to-br from-medical-600 to-teal-600 p-6 text-white shadow-xl shadow-medical-600/25">
              <h3 class="font-display text-lg font-800 text-white">{{ t('publicComponents.doctorDetails.readyToBook') }}</h3>
              <p class="mt-1 text-sm text-medical-100">{{ t('publicComponents.doctorDetails.readyToBookText') }}</p>
              <RouterLink :to="{ path: '/book-appointment', query: { doctor: doctor.id } }" class="mt-4 flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-medical-700 transition hover:bg-medical-50">
                {{ t('publicComponents.doctorDetails.bookAppointment') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
              </RouterLink>
              <p class="mt-3 text-center text-xs text-medical-100"><i class="bi bi-lightning-charge-fill me-1" aria-hidden="true"></i> {{ t('publicComponents.doctorDetails.freeCancellation') }}</p>
            </div>

            <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
              <h3 class="font-display text-sm font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.doctorDetails.sameDepartment') }}</h3>
              <ul class="mt-3 space-y-2">
                <li v-for="colleague in colleagues" :key="colleague.id">
                  <RouterLink :to="{ path: '/doctor-details', query: { id: colleague.id } }" class="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-medical-50 dark:hover:bg-slate-800">
                    <span class="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br text-xs font-800 text-white" :class="colleague.color">{{ colleague.initials }}</span>
                    <span class="min-w-0">
                      <span class="block truncate text-sm font-semibold text-ink-800 group-hover:text-medical-700 dark:text-slate-200 dark:group-hover:text-medical-400">{{ colleague.name }}</span>
                      <span class="block text-xs text-ink-400 dark:text-slate-400">{{ colleague.role }}</span>
                    </span>
                  </RouterLink>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      <div v-else class="rounded-2xl border border-ink-200/70 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <p class="text-ink-500 dark:text-slate-400">{{ t('publicComponents.doctorDetails.notFoundBody') }}</p>
        <RouterLink to="/doctors" class="mt-4 inline-flex items-center gap-2 rounded-full bg-medical-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-medical-700">
          {{ t('publicComponents.doctorDetails.browseAll') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
        </RouterLink>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHero from '../common/PageHero.vue'
import DoctorSchedule from './DoctorSchedule.vue'
import { doctors } from '../../../data/publicSite.js'

const { t } = useI18n()
const route = useRoute()
const doctorId = computed(() => Number(route.query.id))
const doctor = computed(() => doctors.find((d) => d.id === doctorId.value))
const colleagues = computed(() => (doctor.value ? doctors.filter((d) => d.department === doctor.value.department && d.id !== doctor.value.id) : []))
</script>
<template>
  <div>
    <PageHero
      :kicker="t('publicViews.doctors.kicker')"
      :title="t('publicViews.doctors.title')"
      :description="t('publicViews.doctors.description')"
      :crumbs="[{ label: t('publicViews.doctors.crumb') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-center gap-3">
        <div class="relative min-w-0 flex-1 sm:max-w-sm">
          <i class="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-400" aria-hidden="true"></i>
          <input
            v-model="query"
            type="search"
            :placeholder="t('publicViews.doctors.searchPlaceholder')"
            class="w-full rounded-full border border-ink-200 bg-white py-3 pl-11 pr-4 text-sm text-ink-800 placeholder:text-ink-400 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
        </div>
        <select v-model="department" class="rounded-full border border-ink-200 bg-white px-5 py-3 text-sm font-semibold text-ink-700 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">
          <option value="">{{ t('publicViews.doctors.allDepartments') }}</option>
          <option v-for="dept in departments" :key="dept.id" :value="dept.name">{{ dept.name }}</option>
        </select>
        <button
          type="button"
          class="rounded-full px-4 py-3 text-sm font-bold transition"
          :class="onlyAvailable ? 'bg-medical-600 text-white shadow-lg shadow-medical-600/25' : 'border border-ink-200 bg-white text-ink-600 hover:border-medical-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'"
          @click="onlyAvailable = !onlyAvailable"
        >
          <i class="bi bi-check-circle me-1.5" aria-hidden="true"></i> {{ t('publicViews.doctors.availableNow') }}
        </button>
      </div>

      <p class="mt-4 text-sm text-ink-400 dark:text-slate-400">{{ t('publicViews.doctors.showing', { shown: filteredDoctors.length, total: doctors.length }) }}</p>

      <div v-if="filteredDoctors.length" class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <DoctorCard v-for="doctor in filteredDoctors" :key="doctor.id" :doctor="doctor" />
      </div>
      <div v-else class="mt-8 rounded-2xl border border-dashed border-ink-300 bg-white/60 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/60">
        <p class="text-ink-500 dark:text-slate-400">{{ t('publicViews.doctors.noResults') }}</p>
        <button type="button" class="mt-4 text-sm font-bold text-medical-600" @click="resetFilters">{{ t('publicViews.doctors.clearFilters') }}</button>
      </div>

      <div class="mt-14 rounded-2xl bg-gradient-to-br from-medical-600 to-teal-600 p-8 text-white sm:p-10">
        <div class="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 class="font-display text-xl font-extrabold text-white sm:text-2xl">{{ t('publicViews.doctors.ctaTitle') }}</h2>
            <p class="mt-1 text-sm text-medical-100">{{ t('publicViews.doctors.ctaText') }}</p>
          </div>
          <RouterLink to="/doctor-schedule" class="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-medical-700 transition hover:bg-medical-50">
            {{ t('publicViews.doctors.viewSchedule') }} <i class="bi bi-calendar-week" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHero from '../../components/public/common/PageHero.vue'
import DoctorCard from '../../components/public/doctors/DoctorCard.vue'
import { departments, doctors } from '../../data/publicSite.js'

const route = useRoute()
const { t } = useI18n()
const query = ref(route.query.q || '')
const department = ref('')
const onlyAvailable = ref(false)

const filteredDoctors = computed(() => {
  const q = query.value.trim().toLowerCase()
  return doctors.filter((d) => {
    const matchesQuery = !q || d.name.toLowerCase().includes(q) || d.role.toLowerCase().includes(q) || d.department.toLowerCase().includes(q)
    const matchesDept = !department.value || d.department === department.value
    const matchesAvailability = !onlyAvailable.value || d.available
    return matchesQuery && matchesDept && matchesAvailability
  })
})

const resetFilters = () => {
  query.value = ''
  department.value = ''
  onlyAvailable.value = false
}
</script>
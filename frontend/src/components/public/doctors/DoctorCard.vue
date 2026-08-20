<template>
  <article class="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-sm shadow-ink-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-medical-900/10 dark:border-slate-800 dark:bg-slate-900">
    <RouterLink
      :to="{ path: '/doctor-details', query: { id: doctor.id } }"
      class="absolute inset-0 z-[1]"
      :aria-label="t('publicComponents.doctorCard.viewProfile', { name: doctor.name })"
    ></RouterLink>

    <div class="p-5 pb-4">
      <div class="flex items-center gap-4">
        <div
          class="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br text-lg font-extrabold text-white shadow-lg shadow-ink-900/10"
          :class="doctor.color"
        >
          {{ doctor.initials }}
        </div>
        <div class="min-w-0 flex-1">
          <h3 class="truncate font-display text-base font-extrabold text-ink-900 dark:text-slate-100">{{ doctor.name }}</h3>
          <p class="mt-0.5 text-sm font-semibold text-medical-700 dark:text-medical-400">{{ doctor.role }}</p>
        </div>
      </div>

      <div class="mt-3 flex items-center gap-2">
        <span
          class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide"
          :class="doctor.available ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-ink-100 text-ink-500 dark:bg-slate-800 dark:text-slate-400'"
        >
          <span class="h-1.5 w-1.5 rounded-full" :class="doctor.available ? 'animate-pulse bg-emerald-500' : 'bg-ink-400'"></span>
          {{ doctor.available ? t('publicComponents.doctorCard.available') : t('publicComponents.doctorCard.booked') }}
        </span>
        <span class="truncate text-xs text-ink-400 dark:text-slate-400">{{ doctor.department }}</span>
      </div>
    </div>

    <div class="flex flex-1 flex-col px-5 pb-5">
      <p class="flex-1 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ doctor.bio }}</p>

      <div class="mt-4 flex items-center justify-between rounded-xl bg-ink-50 px-3.5 py-2.5 text-sm dark:bg-slate-800">
        <span class="flex items-center gap-1.5 font-semibold text-ink-700 dark:text-slate-300">
          <i class="bi bi-star-fill text-amber-400" aria-hidden="true"></i>
          {{ doctor.rating.toFixed(1) }}
          <span class="font-normal text-ink-400 dark:text-slate-400">({{ doctor.reviews }})</span>
        </span>
        <span class="flex items-center gap-1.5 font-semibold text-ink-700 dark:text-slate-300">
          <i class="bi bi-clock text-teal-600 dark:text-teal-400" aria-hidden="true"></i>
          {{ t('publicComponents.doctorCard.years', { years: doctor.experience }) }}
        </span>
      </div>

      <div class="mt-4 flex items-center justify-between border-t border-ink-100 pt-4 dark:border-slate-800">
        <span class="text-sm font-extrabold text-ink-900 dark:text-slate-100">
          ${{ doctor.price }}
          <span class="text-xs font-medium text-ink-400 dark:text-slate-400">{{ t('publicComponents.doctorCard.perVisit') }}</span>
        </span>
        <RouterLink
          :to="{ path: '/book-appointment', query: { doctor: doctor.id } }"
          class="relative z-[2] inline-flex items-center gap-1.5 rounded-full bg-medical-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-medical-700 group-hover:shadow-lg group-hover:shadow-medical-600/30"
        >
          {{ t('publicComponents.doctorCard.book') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </RouterLink>
      </div>
    </div>
  </article>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  doctor: { type: Object, required: true },
})
</script>
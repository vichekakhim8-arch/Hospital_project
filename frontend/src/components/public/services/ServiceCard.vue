<template>
  <RouterLink :to="{ path: '/service-details', query: { id: service.id } }" class="group flex h-full flex-col rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-medical-900/10 dark:border-slate-800 dark:bg-slate-900">
    <span class="grid h-12 w-12 place-items-center rounded-xl text-xl" :class="service.color"><i :class="service.icon" aria-hidden="true"></i></span>
    <h3 class="mt-4 font-display text-base font-extrabold text-ink-900 group-hover:text-medical-700 dark:text-slate-100 dark:group-hover:text-medical-400">{{ service.title }}</h3>
    <p class="mt-2 flex-1 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ service.text }}</p>
    <span class="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-medical-600 transition group-hover:gap-2.5 dark:text-medical-400">
      {{ t('publicComponents.serviceCard.learnMore') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
    </span>
  </RouterLink>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  service: { type: Object, required: true },
})
</script>
<template>
  <RouterLink :to="{ path: '/department-details', query: { id: department.id } }" class="group flex h-full flex-col rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-medical-900/10 dark:border-slate-800 dark:bg-slate-900">
    <div class="flex items-start justify-between gap-3">
      <span class="grid h-12 w-12 place-items-center rounded-xl text-xl" :class="department.color"><i :class="department.icon" aria-hidden="true"></i></span>
      <span class="rounded-full bg-ink-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-ink-500 dark:bg-slate-800 dark:text-slate-400">{{ department.capacity }}</span>
    </div>
    <h3 class="mt-4 font-display text-base font-800 text-ink-900 group-hover:text-medical-700 dark:text-slate-100 dark:group-hover:text-medical-400">{{ department.name }}</h3>
    <p class="mt-2 flex-1 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ department.blurb }}</p>
    <span class="mt-5 inline-flex items-center gap-1.5 text-sm font-bold text-medical-600 transition group-hover:gap-2.5 dark:text-medical-400">
      {{ t('publicComponents.departmentCard.explore') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
    </span>
  </RouterLink>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  department: { type: Object, required: true },
})
</script>
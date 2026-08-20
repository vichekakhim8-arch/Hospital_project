<template>
  <RouterLink :to="{ path: '/health-article-details', query: { id: article.id } }" class="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-sm shadow-ink-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-medical-900/10 dark:border-slate-800 dark:bg-slate-900">
    <div class="relative flex items-center gap-4 bg-gradient-to-br p-5" :class="article.color">
      <span class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white/20 text-2xl text-white ring-4 ring-white/15"><i :class="article.icon" aria-hidden="true"></i></span>
      <div class="min-w-0">
        <span class="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-white">{{ article.category }}</span>
        <p class="mt-1.5 text-xs text-white/90"><i class="bi bi-calendar3 me-1" aria-hidden="true"></i>{{ article.date }} · <i class="bi bi-clock me-0.5" aria-hidden="true"></i>{{ article.readTime }}</p>
      </div>
    </div>
    <div class="flex flex-1 flex-col p-5">
      <h3 class="font-display text-base font-extrabold leading-snug text-ink-900 transition group-hover:text-medical-700 dark:text-slate-100 dark:group-hover:text-medical-400">{{ article.title }}</h3>
      <p class="mt-2 flex-1 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ article.excerpt }}</p>
      <span class="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-medical-600 transition group-hover:gap-2.5 dark:text-medical-400">
        {{ t('publicComponents.articleCard.read') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
      </span>
    </div>
  </RouterLink>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  article: { type: Object, required: true },
})
</script>
<template>
  <section class="relative overflow-hidden bg-gradient-to-br from-medical-950 via-medical-900 to-teal-900 text-white">
    <div class="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-medical-500/20 blur-3xl"></div>
    <div class="pointer-events-none absolute -bottom-32 right-0 h-80 w-80 rounded-full bg-teal-400/20 blur-3xl"></div>

    <div class="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8" :class="{ 'lg:py-28': !compact }">
      <nav v-if="crumbs && crumbs.length" class="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-semibold text-medical-200/80">
        <RouterLink to="/" class="transition hover:text-white">{{ t('publicComponents.pageHero.home') }}</RouterLink>
        <template v-for="crumb in crumbs" :key="crumb.label">
          <i class="bi bi-chevron-right text-[9px] text-medical-300/50" aria-hidden="true"></i>
          <RouterLink v-if="crumb.to" :to="crumb.to" class="transition hover:text-white">{{ crumb.label }}</RouterLink>
          <span v-else class="text-white">{{ crumb.label }}</span>
        </template>
      </nav>

      <span v-if="kicker" class="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-teal-200">
        <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-300"></span>
        {{ kicker }}
      </span>
      <h1 class="mt-4 max-w-3xl font-display text-4xl font-800 tracking-tight text-balance text-white sm:text-5xl">{{ title }}</h1>
      <p v-if="description" class="mt-4 max-w-2xl text-base leading-relaxed text-medical-100/90 sm:text-lg">{{ description }}</p>

      <div v-if="$slots.default" class="mt-8"><slot /></div>
    </div>
  </section>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  kicker: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  compact: { type: Boolean, default: false },
  crumbs: { type: Array, default: () => [] },
})
</script>
<template>
  <div>
    <PageHero
      :kicker="t('publicViews.services.kicker')"
      :title="t('publicViews.services.title')"
      :description="t('publicViews.services.description')"
      :crumbs="[{ label: t('publicViews.services.crumb') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <ServiceCard v-for="service in services" :key="service.id" :service="service" />
      </div>

      <div class="mt-14 grid gap-8 lg:grid-cols-2">
        <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
          <h2 class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicViews.services.labTitle') }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ t('publicViews.services.labText') }}</p>
          <RouterLink to="/laboratory" class="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-medical-600 transition hover:gap-2.5 dark:text-medical-400">
            {{ t('publicViews.services.viewLab') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
        <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-700 dark:bg-slate-900 sm:p-8">
          <h2 class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicViews.services.pharmacyTitle') }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ t('publicViews.services.pharmacyText') }}</p>
          <RouterLink to="/pharmacy" class="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-medical-600 transition hover:gap-2.5 dark:text-medical-400">
            {{ t('publicViews.services.visitPharmacy') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import PageHero from '../../components/public/common/PageHero.vue'
import ServiceCard from '../../components/public/services/ServiceCard.vue'
import { services } from '../../data/publicSite.js'

const { t } = useI18n()

const servicesWithIds = services.map((s, i) => ({ ...s, id: i + 1 }))
</script>
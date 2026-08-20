<template>
  <div>
    <PageHero
      :kicker="t('publicViews.emergency.kicker')"
      :title="t('publicViews.emergency.title')"
      :description="t('publicViews.emergency.description')"
      :crumbs="[{ label: t('publicViews.emergency.crumb') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div v-for="contact in emergencyContacts" :key="contact.title" class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 transition hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-700 dark:bg-slate-900">
          <div class="flex items-start justify-between gap-3">
            <span class="grid h-12 w-12 place-items-center rounded-xl text-xl" :class="contact.color"><i :class="contact.icon" aria-hidden="true"></i></span>
            <a :href="`tel:${contact.phone.replace(/[^0-9+]/g, '')}`" class="font-display text-2xl font-800 text-ink-900 transition hover:text-medical-700 dark:text-slate-100">{{ contact.phone }}</a>
          </div>
          <h3 class="mt-4 font-display text-base font-800 text-ink-900 dark:text-slate-100">{{ contact.title }}</h3>
          <p class="mt-1 text-sm text-ink-500 dark:text-slate-400">{{ contact.note }}</p>
        </div>
      </div>

      <div class="mt-14 grid gap-6 lg:grid-cols-2">
        <div class="rounded-2xl border border-ink-200/70 bg-white p-8 shadow-sm shadow-ink-900/5 dark:border-slate-700 dark:bg-slate-900">
          <h2 class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicViews.emergency.inEmergency') }}</h2>
          <ol class="mt-5 space-y-4">
            <li v-for="(step, i) in steps" :key="i" class="flex items-start gap-4">
              <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-red-50 text-sm font-800 text-red-600 dark:bg-red-500/20 dark:text-red-400">{{ i + 1 }}</span>
              <p class="text-sm leading-relaxed text-ink-600 dark:text-slate-300">{{ t('publicViews.emergency.steps.step' + (i + 1)) }}</p>
            </li>
          </ol>
        </div>

        <div class="rounded-2xl bg-gradient-to-br from-red-600 to-rose-700 p-8 text-white shadow-xl shadow-red-600/25">
          <span class="grid h-12 w-12 place-items-center rounded-xl bg-white/15 text-2xl"><i class="bi bi-truck" aria-hidden="true"></i></span>
          <h2 class="mt-4 font-display text-xl font-800 text-white">{{ t('publicViews.emergency.ambulanceDispatch') }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-red-100">{{ t('publicViews.emergency.ambulanceText') }}</p>
          <a href="tel:999" class="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-red-700 shadow-lg transition hover:bg-red-50">
            <i class="bi bi-telephone-fill" aria-hidden="true"></i> {{ t('publicViews.emergency.callAmbulance') }}
          </a>
          <p class="mt-4 text-xs text-red-100"><i class="bi bi-info-circle me-1" aria-hidden="true"></i> {{ t('publicViews.emergency.erDirectLine') }}</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import PageHero from '../../components/public/common/PageHero.vue'
import { emergencyContacts } from '../../data/publicSite.js'

const { t } = useI18n()

const steps = [1, 2, 3, 4]
</script>
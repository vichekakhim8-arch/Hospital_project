<template>
  <div>
    <PageHero
      :kicker="t('publicComponents.labServices.kicker')"
      :title="t('publicComponents.labServices.title')"
      :description="t('publicComponents.labServices.description')"
      :crumbs="[{ label: t('publicComponents.labServices.crumb') }]"
    />

    <section class="mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
        <div class="overflow-x-auto">
          <table class="w-full min-w-[520px] text-left text-sm">
            <thead>
              <tr class="border-b border-ink-100 bg-ink-50/60 text-xs font-bold uppercase tracking-wide text-ink-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <th class="px-5 py-3.5">{{ t('publicComponents.labServices.service') }}</th>
                <th class="px-5 py-3.5">{{ t('publicComponents.labServices.turnaround') }}</th>
                <th class="px-5 py-3.5 text-right">{{ t('publicComponents.labServices.price') }}</th>
                <th class="px-5 py-3.5 text-right">{{ t('publicComponents.labServices.action') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="service in labServices" :key="service.id" class="border-b border-ink-100 last:border-0 dark:border-slate-800">
                <td class="px-5 py-4">
                  <span class="flex items-center gap-3">
                    <span class="grid h-9 w-9 place-items-center rounded-lg text-sm" :class="service.color"><i :class="service.icon" aria-hidden="true"></i></span>
                    <span class="font-semibold text-ink-800 dark:text-slate-200">{{ service.name }}</span>
                  </span>
                </td>
                <td class="px-5 py-4 text-ink-500 dark:text-slate-400"><i class="bi bi-clock me-1 text-teal-600 dark:text-teal-400" aria-hidden="true"></i>{{ service.turnaround }}</td>
                <td class="px-5 py-4 text-right font-800 text-ink-900 dark:text-slate-100">${{ service.price }}</td>
                <td class="px-5 py-4 text-right">
                  <RouterLink :to="bookTo(service)" class="inline-flex items-center gap-1.5 rounded-full bg-medical-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-medical-700">
                    {{ t('publicComponents.labServices.bookTest') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
                  </RouterLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="mt-8 grid gap-6 rounded-2xl border border-ink-200/70 bg-medical-50/60 p-6 text-sm leading-relaxed text-ink-600 sm:p-8 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
        <p class="flex items-start gap-3"><i class="bi bi-info-circle-fill mt-0.5 text-medical-600 dark:text-medical-400" aria-hidden="true"></i>
          {{ t('publicComponents.labServices.note') }}
        </p>
      </div>
    </section>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import PageHero from '../common/PageHero.vue'
import { labServices } from '../../../data/publicSite.js'

const { t } = useI18n()

const bookTo = (service) => ({
  path: '/book-appointment',
  query: { department: 1, note: service.name },
})
</script>
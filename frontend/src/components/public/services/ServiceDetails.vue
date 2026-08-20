<template>
  <div>
    <PageHero
      :kicker="t('publicComponents.serviceDetails.kicker')"
      :title="service ? service.title : t('publicComponents.serviceDetails.notFoundTitle')"
      :description="service ? service.text : t('publicComponents.serviceDetails.notFoundDescription')"
      :crumbs="[{ label: t('publicComponents.serviceDetails.services'), to: '/services' }, { label: service ? service.title : t('publicComponents.serviceDetails.details') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div v-if="service" class="grid gap-8 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div class="flex items-center gap-4">
              <span class="grid h-16 w-16 place-items-center rounded-2xl text-2xl" :class="service.color"><i :class="service.icon" aria-hidden="true"></i></span>
              <div>
                <h2 class="font-display text-2xl font-800 text-ink-900 dark:text-slate-100">{{ service.title }}</h2>
                <p class="text-sm text-ink-400 dark:text-slate-400">{{ t('publicComponents.serviceDetails.availableForAll') }}</p>
              </div>
            </div>

            <h3 class="mt-8 font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.serviceDetails.whatToExpect') }}</h3>
            <ol class="mt-4 space-y-4">
              <li v-for="(step, i) in steps" :key="i" class="flex items-start gap-4">
                <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-medical-50 text-sm font-800 text-medical-700 dark:bg-slate-800 dark:text-medical-400">{{ i + 1 }}</span>
                <div>
                  <p class="font-semibold text-ink-800 dark:text-slate-200">{{ step.title }}</p>
                  <p class="mt-0.5 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ step.body }}</p>
                </div>
              </li>
            </ol>

            <div class="mt-8 rounded-2xl border border-ink-200/70 bg-medical-50/60 p-6 text-sm leading-relaxed text-ink-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <p class="flex items-start gap-3"><i class="bi bi-info-circle-fill mt-0.5 text-medical-600 dark:text-medical-400" aria-hidden="true"></i>
                {{ t('publicComponents.serviceDetails.pricingNote') }}
              </p>
            </div>
          </div>
        </div>

        <aside class="lg:col-span-1">
          <div class="sticky top-24 space-y-6">
            <div class="rounded-2xl bg-gradient-to-br from-medical-600 to-teal-600 p-6 text-white shadow-xl shadow-medical-600/25">
              <h3 class="font-display text-lg font-800 text-white">{{ t('publicComponents.serviceDetails.interested') }}</h3>
              <p class="mt-1 text-sm text-medical-100">{{ t('publicComponents.serviceDetails.interestedText') }}</p>
              <RouterLink to="/book-appointment" class="mt-4 flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-medical-700 transition hover:bg-medical-50">
                {{ t('publicComponents.serviceDetails.bookConsultation') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
              </RouterLink>
            </div>
            <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
              <h3 class="font-display text-sm font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.serviceDetails.relatedServices') }}</h3>
              <ul class="mt-3 space-y-2">
                <li v-for="related in relatedServices" :key="related.id">
                  <RouterLink :to="{ path: '/service-details', query: { id: related.id } }" class="flex items-center gap-3 rounded-xl p-2 text-sm font-semibold text-ink-700 transition hover:bg-medical-50 hover:text-medical-700 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-medical-400">
                    <span class="grid h-8 w-8 place-items-center rounded-lg text-sm" :class="related.color"><i :class="related.icon" aria-hidden="true"></i></span>
                    {{ related.title }}
                  </RouterLink>
                </li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      <div v-else class="rounded-2xl border border-ink-200/70 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <p class="text-ink-500 dark:text-slate-400">{{ t('publicComponents.serviceDetails.notFoundBody') }}</p>
        <RouterLink to="/services" class="mt-4 inline-flex items-center gap-2 rounded-full bg-medical-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-medical-700">
          {{ t('publicComponents.serviceDetails.browseAll') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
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
import { services } from '../../../data/publicSite.js'

const { t } = useI18n()
const route = useRoute()
const withIds = services.map((s, i) => ({ ...s, id: i + 1 }))
const serviceId = computed(() => Number(route.query.id))
const service = computed(() => withIds.find((s) => s.id === serviceId.value))
const relatedServices = computed(() => withIds.filter((s) => s.id !== serviceId.value).slice(0, 4))

const steps = computed(() => t('publicComponents.serviceDetails.steps'))
</script>
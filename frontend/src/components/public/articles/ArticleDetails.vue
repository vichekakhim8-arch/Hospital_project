<template>
  <div>
    <PageHero
      :kicker="t('publicComponents.articleDetails.kicker')"
      :title="article ? article.title : t('publicComponents.articleDetails.notFoundTitle')"
      :description="article ? `${article.category} · ${article.date} · ${article.readTime}` : t('publicComponents.articleDetails.notFoundDescription')"
      :crumbs="[{ label: t('publicComponents.articleDetails.kicker'), to: '/health-articles' }, { label: article ? article.title : t('publicComponents.articleDetails.details') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div v-if="article" class="grid gap-8 lg:grid-cols-3">
        <article class="lg:col-span-2">
          <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 sm:p-10 dark:border-slate-800 dark:bg-slate-900">
            <div class="flex flex-wrap items-center gap-3 text-xs text-ink-400 dark:text-slate-400">
              <span class="rounded-full bg-medical-50 px-3 py-1 font-bold uppercase tracking-wide text-medical-700 dark:bg-slate-800 dark:text-medical-400">{{ article.category }}</span>
              <span class="flex items-center gap-1"><i class="bi bi-calendar3" aria-hidden="true"></i> {{ article.date }}</span>
              <span class="flex items-center gap-1"><i class="bi bi-clock" aria-hidden="true"></i> {{ article.readTime }}</span>
            </div>

            <p class="mt-6 text-sm leading-relaxed text-ink-600 dark:text-slate-300">{{ article.excerpt }} {{ t('publicComponents.articleDetails.excerptSuffix') }}</p>

            <div class="mt-6 space-y-6 text-sm leading-relaxed text-ink-600 dark:text-slate-300">
              <section v-for="(section, i) in sections" :key="i">
                <h2 class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ section.heading }}</h2>
                <p class="mt-2">{{ section.body }}</p>
                <ul v-if="section.list" class="mt-3 space-y-2">
                  <li v-for="(item, j) in section.list" :key="j" class="flex items-start gap-2.5">
                    <i class="bi bi-check-circle-fill mt-0.5 text-teal-600 dark:text-teal-400" aria-hidden="true"></i> {{ item }}
                  </li>
                </ul>
              </section>
            </div>

            <div class="mt-8 rounded-2xl bg-gradient-to-br from-medical-600 to-teal-600 p-6 text-white">
              <h3 class="font-display text-lg font-800 text-white">{{ t('publicComponents.articleDetails.specialistTitle') }}</h3>
              <p class="mt-1 text-sm text-medical-100">{{ t('publicComponents.articleDetails.specialistText') }}</p>
              <RouterLink to="/book-appointment" class="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-medical-700 transition hover:bg-medical-50">
                {{ t('publicComponents.articleDetails.bookAppointment') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
              </RouterLink>
            </div>
          </div>
        </article>

        <aside class="lg:col-span-1">
          <div class="sticky top-24 rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
            <h3 class="font-display text-sm font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.articleDetails.moreToRead') }}</h3>
            <ul class="mt-3 space-y-2">
              <li v-for="related in relatedArticles" :key="related.id">
                <RouterLink :to="{ path: '/health-article-details', query: { id: related.id } }" class="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-medical-50 dark:hover:bg-slate-800">
                  <span class="grid h-9 w-9 shrink-0 place-items-center rounded-lg text-sm text-white" :class="related.color"><i :class="related.icon" aria-hidden="true"></i></span>
                  <span class="min-w-0">
                    <span class="block text-sm font-semibold leading-snug text-ink-800 group-hover:text-medical-700 dark:text-slate-200 dark:group-hover:text-medical-400">{{ related.title }}</span>
                    <span class="block text-xs text-ink-400 dark:text-slate-400">{{ related.readTime }}</span>
                  </span>
                </RouterLink>
              </li>
            </ul>
          </div>
        </aside>
      </div>

      <div v-else class="rounded-2xl border border-ink-200/70 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <p class="text-ink-500 dark:text-slate-400">{{ t('publicComponents.articleDetails.notFoundBody') }}</p>
        <RouterLink to="/health-articles" class="mt-4 inline-flex items-center gap-2 rounded-full bg-medical-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-medical-700">
          {{ t('publicComponents.articleDetails.browseLibrary') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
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
import { healthArticles } from '../../../data/publicSite.js'

const { t } = useI18n()
const route = useRoute()
const articleId = computed(() => Number(route.query.id))
const article = computed(() => healthArticles.find((a) => a.id === articleId.value))
const relatedArticles = computed(() => healthArticles.filter((a) => a.id !== articleId.value).slice(0, 4))

const sections = computed(() => [
  { heading: t('publicComponents.articleDetails.sections.whyItMatters'), body: t('publicComponents.articleDetails.sections.whyItMattersBody') },
  { heading: t('publicComponents.articleDetails.sections.practicalSteps'), body: t('publicComponents.articleDetails.sections.practicalStepsBody'), list: t('publicComponents.articleDetails.sections.practicalStepsList') },
  { heading: t('publicComponents.articleDetails.sections.seeProfessional'), body: t('publicComponents.articleDetails.sections.seeProfessionalBody') },
])
</script>
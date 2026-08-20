<template>
  <div>
    <PageHero
      :kicker="t('publicViews.healthArticles.kicker')"
      :title="t('publicViews.healthArticles.title')"
      :description="t('publicViews.healthArticles.description')"
      :crumbs="[{ label: t('publicViews.healthArticles.crumb') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="cat in categories"
          :key="cat"
          type="button"
          class="rounded-full px-4 py-2 text-xs font-bold transition"
          :class="category === cat ? 'bg-medical-600 text-white shadow-lg shadow-medical-600/25' : 'border border-ink-200 bg-white text-ink-600 hover:border-medical-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'"
          @click="category = category === cat ? '' : cat"
        >
          {{ cat }}
        </button>
      </div>

      <div v-if="filteredArticles.length" class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <ArticleCard v-for="article in filteredArticles" :key="article.id" :article="article" />
      </div>
      <div v-else class="mt-8 rounded-2xl border border-dashed border-ink-300 bg-white/60 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/60">
        <p class="text-ink-500 dark:text-slate-400">{{ t('publicViews.healthArticles.noResults') }}</p>
      </div>

      <div class="mt-14 rounded-2xl bg-gradient-to-br from-medical-600 to-teal-600 p-8 text-white sm:p-10">
        <div class="flex flex-wrap items-center justify-between gap-6">
          <div>
            <h2 class="font-display text-xl font-800 text-white">{{ t('publicViews.healthArticles.ctaTitle') }}</h2>
            <p class="mt-1 text-sm text-medical-100">{{ t('publicViews.healthArticles.ctaText') }}</p>
          </div>
          <RouterLink to="/book-appointment" class="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-medical-700 transition hover:bg-medical-50">
            {{ t('publicViews.healthArticles.ctaButton') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHero from '../../components/public/common/PageHero.vue'
import ArticleCard from '../../components/public/articles/ArticleCard.vue'
import { healthArticles } from '../../data/publicSite.js'

const { t } = useI18n()

const category = ref('')
const categories = [...new Set(healthArticles.map((a) => a.category))]

const filteredArticles = computed(() => (category.value ? healthArticles.filter((a) => a.category === category.value) : healthArticles))
</script>
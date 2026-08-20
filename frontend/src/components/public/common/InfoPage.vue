<template>
  <div>
    <PageHero
      :kicker="hero.kicker"
      :title="hero.title"
      :description="hero.description"
      :crumbs="hero.crumbs"
    />

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <!-- FAQ -->
      <div v-if="content === 'faqs'" class="mx-auto max-w-3xl">
        <div v-for="(faq, i) in faqs" :key="i" class="group mb-3 overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            class="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
            :aria-expanded="openIndex === i"
            @click="openIndex = openIndex === i ? -1 : i"
          >
            <span class="font-display text-sm font-800 text-ink-900 sm:text-base dark:text-slate-100">{{ faq.q }}</span>
            <span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-medical-50 text-medical-600 transition group-hover:bg-medical-100 dark:bg-slate-800 dark:text-medical-400 dark:group-hover:bg-slate-700">
              <i class="bi text-sm" :class="openIndex === i ? 'bi-dash-lg' : 'bi-plus-lg'" aria-hidden="true"></i>
            </span>
          </button>
          <transition name="faq">
            <div v-show="openIndex === i" class="px-5 pb-5">
              <p class="text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ faq.a }}</p>
            </div>
          </transition>
        </div>

        <div class="mt-8 rounded-2xl bg-gradient-to-br from-medical-600 to-teal-600 p-6 text-center text-white sm:p-8">
          <h2 class="font-display text-xl font-800 text-white">{{ t('publicComponents.infoPage.faqs.title') }}</h2>
          <p class="mt-1 text-sm text-medical-100">{{ t('publicComponents.infoPage.faqs.description') }}</p>
          <RouterLink to="/contact" class="mt-4 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-medical-700 transition hover:bg-medical-50">
            {{ t('publicComponents.infoPage.faqs.contact') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </div>

      <!-- Health tips -->
      <div v-else-if="content === 'health-tips'" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <article v-for="(tip, i) in healthTips" :key="i" class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
          <span class="grid h-12 w-12 place-items-center rounded-xl bg-medical-50 text-xl text-medical-600 dark:bg-slate-800 dark:text-medical-400"><i :class="tip.icon" aria-hidden="true"></i></span>
          <h3 class="mt-4 font-display text-base font-800 text-ink-900 dark:text-slate-100">{{ tip.title }}</h3>
          <p class="mt-2 text-sm leading-relaxed text-ink-500 dark:text-slate-400">{{ tip.tip }}</p>
        </article>
      </div>

      <!-- Insurance -->
      <div v-else-if="content === 'insurance'">
        <div class="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          <div v-for="partner in insurancePartners" :key="partner.code" class="rounded-2xl border border-ink-200/70 bg-white p-5 shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
            <div class="flex items-center justify-between gap-3">
              <span class="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br text-sm font-800 text-white" :class="partner.color">
                {{ partner.name.split(' ').map((w) => w[0]).slice(0, 2).join('') }}
              </span>
              <span class="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700 dark:bg-slate-800 dark:text-teal-400">{{ partner.type }}</span>
            </div>
            <h3 class="mt-4 font-display text-base font-800 text-ink-900 dark:text-slate-100">{{ partner.name }}</h3>
            <p class="mt-1 text-xs text-ink-400 dark:text-slate-400">{{ t('publicComponents.infoPage.insurance.planCode', { code: partner.code }) }}</p>
          </div>
        </div>
        <div class="mt-8 rounded-2xl border border-ink-200/70 bg-medical-50/60 p-6 text-sm leading-relaxed text-ink-600 sm:p-8 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
          <p class="flex items-start gap-3"><i class="bi bi-info-circle-fill mt-0.5 text-medical-600 dark:text-medical-400" aria-hidden="true"></i>
            {{ t('publicComponents.infoPage.insurance.note', { phone: hospitalAddress.phone }) }}
          </p>
        </div>
      </div>

      <!-- Privacy / Terms / About -->
      <div v-else class="prose mx-auto max-w-3xl">
        <div class="space-y-8 text-sm leading-relaxed text-ink-600 dark:text-slate-300">
          <section v-for="section in articleSections" :key="section.heading">
            <h2 class="font-display text-xl font-800 text-ink-900 dark:text-slate-100">{{ section.heading }}</h2>
            <p class="mt-2">{{ section.body }}</p>
          </section>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import PageHero from './PageHero.vue'
import { faqs, healthTips, hospitalAddress, insurancePartners } from '../../../data/publicSite.js'

const { t } = useI18n()
const props = defineProps({
  content: { type: String, required: true },
})

const openIndex = ref(-1)

const heroKeyMap = {
  about: 'about',
  faqs: 'faqs',
  'health-tips': 'healthTips',
  insurance: 'insurance',
  privacy: 'privacy',
  terms: 'terms',
}

const hero = computed(() => {
  const key = heroKeyMap[props.content] || 'about'
  return {
    kicker: t(`publicComponents.infoPage.hero.${key}.kicker`),
    title: t(`publicComponents.infoPage.hero.${key}.title`),
    description: t(`publicComponents.infoPage.hero.${key}.description`),
    crumbs: [{ label: t(`publicComponents.infoPage.hero.${key}.crumb`) }],
  }
})

const articleSections = computed(() => {
  if (props.content === 'privacy') {
    const items = [...t('publicComponents.infoPage.sections.privacy.items')]
    items.push({
      heading: t('publicComponents.infoPage.sections.privacy.contact.heading'),
      body: t('publicComponents.infoPage.sections.privacy.contact.body', { email: hospitalAddress.email, phone: hospitalAddress.phone }),
    })
    return items
  }
  if (props.content === 'terms') {
    return t('publicComponents.infoPage.sections.terms')
  }
  return t('publicComponents.infoPage.sections.about')
})
</script>

<style scoped>
.faq-enter-active,
.faq-leave-active {
  transition: opacity 0.2s ease;
}
.faq-enter-from,
.faq-leave-to {
  opacity: 0;
}
</style>
<template>
  <div>
    <PageHero
      :kicker="t('publicComponents.departmentDetails.kicker')"
      :title="department ? department.name : t('publicComponents.departmentDetails.notFoundTitle')"
      :description="department ? department.blurb : t('publicComponents.departmentDetails.notFoundDescription')"
      :crumbs="[{ label: t('publicComponents.departmentDetails.departments'), to: '/departments' }, { label: department ? department.name : t('publicComponents.departmentDetails.details') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
      <div v-if="department" class="grid gap-8 lg:grid-cols-3">
        <div class="lg:col-span-2">
          <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div class="flex flex-wrap items-center gap-4">
              <span class="grid h-16 w-16 place-items-center rounded-2xl text-2xl" :class="department.color"><i :class="department.icon" aria-hidden="true"></i></span>
              <div class="min-w-0 flex-1">
                <span class="rounded-full bg-medical-50 px-3 py-1 text-xs font-bold uppercase tracking-wide text-medical-700 dark:bg-slate-800 dark:text-medical-400">{{ department.capacity }}</span>
              </div>
            </div>

            <h3 class="mt-8 font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.departmentDetails.about') }}</h3>
            <p class="mt-2 text-sm leading-relaxed text-ink-600 dark:text-slate-300">{{ department.blurb }} {{ t('publicComponents.departmentDetails.aboutText') }}</p>

            <h3 class="mt-8 font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.departmentDetails.keyServices') }}</h3>
            <ul class="mt-3 grid gap-2.5 sm:grid-cols-2">
              <li v-for="service in departmentServices" :key="service" class="flex items-start gap-2.5 rounded-xl border border-ink-100 bg-ink-50/50 px-4 py-3 text-sm text-ink-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                <i class="bi bi-check-circle-fill mt-0.5 text-teal-600 dark:text-teal-400" aria-hidden="true"></i> {{ service }}
              </li>
            </ul>

            <RouterLink :to="{ path: '/book-appointment', query: { department: department.id } }" class="mt-8 inline-flex items-center gap-2 rounded-xl bg-medical-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-medical-600/25 transition hover:bg-medical-700">
              {{ t('publicComponents.departmentDetails.bookInDepartment') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
            </RouterLink>
          </div>
        </div>

        <aside class="lg:col-span-1">
          <div class="sticky top-24 rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
            <h3 class="font-display text-sm font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.departmentDetails.doctorsInDepartment') }}</h3>
            <ul v-if="deptDoctors.length" class="mt-3 space-y-2">
              <li v-for="doc in deptDoctors" :key="doc.id">
                <RouterLink :to="{ path: '/doctor-details', query: { id: doc.id } }" class="group flex items-center gap-3 rounded-xl p-2 transition hover:bg-medical-50 dark:hover:bg-slate-800">
                  <span class="grid h-9 w-9 place-items-center rounded-lg bg-gradient-to-br text-xs font-800 text-white" :class="doc.color">{{ doc.initials }}</span>
                  <span class="min-w-0">
                    <span class="block truncate text-sm font-semibold text-ink-800 group-hover:text-medical-700 dark:text-slate-200 dark:group-hover:text-medical-400">{{ doc.name }}</span>
                    <span class="block text-xs text-ink-400 dark:text-slate-400">{{ doc.role }}</span>
                  </span>
                </RouterLink>
              </li>
            </ul>
            <p v-else class="mt-3 text-sm text-ink-400 dark:text-slate-400">{{ t('publicComponents.departmentDetails.noDoctors') }}</p>
          </div>
        </aside>
      </div>

      <div v-else class="rounded-2xl border border-ink-200/70 bg-white p-10 text-center dark:border-slate-800 dark:bg-slate-900">
        <p class="text-ink-500 dark:text-slate-400">{{ t('publicComponents.departmentDetails.notFoundBody') }}</p>
        <RouterLink to="/departments" class="mt-4 inline-flex items-center gap-2 rounded-full bg-medical-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-medical-700">
          {{ t('publicComponents.departmentDetails.browseAll') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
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
import { departments, doctors } from '../../../data/publicSite.js'

const { t } = useI18n()
const route = useRoute()
const departmentId = computed(() => Number(route.query.id))
const department = computed(() => departments.find((d) => d.id === departmentId.value))
const deptDoctors = computed(() => (department.value ? doctors.filter((d) => d.department === department.value.name) : []))

const servicePool = computed(() => t('publicComponents.departmentDetails.services'))
const departmentServices = computed(() => {
  const pool = [...servicePool.value]
  return pool.sort(() => 0.5 - Math.random()).slice(0, 4)
})
</script>
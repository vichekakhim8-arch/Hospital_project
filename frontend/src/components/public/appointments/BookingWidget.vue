<template>
  <div class="w-full max-w-xl rounded-2xl border border-ink-100 bg-white p-5 shadow-2xl shadow-navy/25 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
    <div class="flex items-center justify-between gap-3">
      <h3 class="font-display text-base font-800 text-ink-900 sm:text-lg dark:text-slate-100">{{ t('publicComponents.bookingWidget.title') }}</h3>
      <span class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700 dark:bg-slate-800 dark:text-teal-400">
        <i class="bi bi-lightning-charge-fill" aria-hidden="true"></i> {{ t('publicComponents.bookingWidget.sameDay') }}
      </span>
    </div>

    <form class="mt-5 grid gap-3 sm:grid-cols-2" @submit.prevent="goToBooking">
      <div class="sm:col-span-2">
        <label for="booking-department" class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookingWidget.department') }}</label>
        <div class="relative">
          <i class="bi bi-hospital absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
          <select id="booking-department" v-model="selectedDepartment" class="h-12 w-full appearance-none rounded-xl border border-ink-200 bg-white pl-10 pr-9 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
            <option value="">{{ t('publicComponents.bookingWidget.allDepartments') }}</option>
            <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
          </select>
          <i class="bi bi-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
        </div>
      </div>

      <div>
        <label for="booking-doctor" class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookingWidget.doctor') }}</label>
        <div class="relative">
          <i class="bi bi-person-badge absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
          <select id="booking-doctor" v-model="selectedDoctor" class="h-12 w-full appearance-none rounded-xl border border-ink-200 bg-white pl-10 pr-9 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
            <option value="">{{ t('publicComponents.bookingWidget.anyDoctor') }}</option>
            <option v-for="doc in filteredDoctors" :key="doc.id" :value="doc.id">{{ doc.name }} — {{ doc.role }}</option>
          </select>
          <i class="bi bi-chevron-down pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
        </div>
      </div>

      <div>
        <label for="booking-date" class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookingWidget.date') }}</label>
        <div class="relative">
          <i class="bi bi-calendar3 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
          <input id="booking-date" v-model="selectedDate" type="date" :min="minDate" class="h-12 w-full rounded-xl border border-ink-200 bg-white pl-10 pr-4 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" />
        </div>
      </div>

      <div class="sm:col-span-2">
        <button type="submit" class="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-medical-600 to-teal-600 text-sm font-bold text-white shadow-lg shadow-medical-600/30 transition hover:shadow-medical-600/45 hover:brightness-110">
          {{ t('publicComponents.bookingWidget.checkAvailability') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
        </button>
        <p class="mt-2.5 flex items-center justify-center gap-1.5 text-center text-[11px] text-ink-500 dark:text-slate-400">
          <i class="bi bi-shield-lock text-teal-600 dark:text-teal-400" aria-hidden="true"></i> {{ t('publicComponents.bookingWidget.noPayment') }}
        </p>
      </div>
    </form>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { departments, doctors } from '../../../data/publicSite.js'

const { t } = useI18n()
const router = useRouter()
const selectedDepartment = ref('')
const selectedDoctor = ref('')
const selectedDate = ref('')

const minDate = new Date().toISOString().split('T')[0]

const filteredDoctors = computed(() =>
  selectedDepartment.value ? doctors.filter((d) => d.department === departments.find((dep) => dep.id === Number(selectedDepartment.value))?.name) : doctors
)

const goToBooking = () => {
  router.push({
    path: '/book-appointment',
    query: {
      department: selectedDepartment.value || undefined,
      doctor: selectedDoctor.value || undefined,
      date: selectedDate.value || undefined,
    },
  })
}
</script>
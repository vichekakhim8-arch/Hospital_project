<template>
  <div>
    <PageHero
      :kicker="t('publicComponents.bookAppointment.kicker')"
      :title="t('publicComponents.bookAppointment.title')"
      :description="t('publicComponents.bookAppointment.description')"
      :crumbs="[{ label: t('publicComponents.bookAppointment.crumb') }]"
    />

    <section class="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div class="grid gap-8 lg:grid-cols-5">
        <form class="lg:col-span-3" @submit.prevent="submit">
          <div class="rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 sm:p-8 dark:border-slate-800 dark:bg-slate-900">
            <div class="mb-6 inline-flex items-center gap-2 rounded-full bg-teal-50 px-4 py-2 text-xs font-bold text-teal-700 dark:bg-slate-800 dark:text-teal-400">
              <i class="bi bi-person-check-fill" aria-hidden="true"></i>
              {{ t('publicComponents.bookAppointment.signedInAs', { name: authStore.user?.name }) }}
            </div>
            <h2 class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.bookAppointment.stepCareTeam') }}</h2>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
              <label class="block sm:col-span-2">
                <span class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookAppointment.department') }}</span>
                <div class="relative">
                  <i class="bi bi-hospital absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
                  <select v-model="form.department" required class="w-full appearance-none rounded-xl border border-ink-200 bg-white py-3 pl-10 pr-9 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" @change="form.doctor = ''">
                    <option value="">{{ t('publicComponents.bookAppointment.selectDepartment') }}</option>
                    <option v-for="dept in departments" :key="dept.id" :value="dept.id">{{ dept.name }}</option>
                  </select>
                  <i class="bi bi-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
                </div>
              </label>

              <label class="block sm:col-span-2">
                <span class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookAppointment.doctor') }}</span>
                <div class="relative">
                  <i class="bi bi-person-badge absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
                  <select v-model="form.doctor" required class="w-full appearance-none rounded-xl border border-ink-200 bg-white py-3 pl-10 pr-9 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                    <option value="">{{ t('publicComponents.bookAppointment.anyDoctor') }}</option>
                    <option v-for="doc in filteredDoctors" :key="doc.id" :value="doc.id">{{ doc.name }} — {{ doc.role }}</option>
                  </select>
                  <i class="bi bi-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
                </div>
              </label>
            </div>

            <h2 class="mt-8 font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.bookAppointment.stepTime') }}</h2>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookAppointment.date') }}</span>
                <div class="relative">
                  <i class="bi bi-calendar3 absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
                  <input v-model="form.date" type="date" :min="minDate" required class="w-full rounded-xl border border-ink-200 bg-white py-3 pl-10 pr-4 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" />
                </div>
              </label>
              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookAppointment.time') }}</span>
                <div class="relative">
                  <i class="bi bi-clock absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
                  <select v-model="form.time" required class="w-full appearance-none rounded-xl border border-ink-200 bg-white py-3 pl-10 pr-9 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                    <option value="">{{ t('publicComponents.bookAppointment.selectTime') }}</option>
                    <option v-for="slot in timeSlots" :key="slot" :value="slot">{{ slot }}</option>
                  </select>
                  <i class="bi bi-chevron-down absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-ink-400 dark:text-slate-500" aria-hidden="true"></i>
                </div>
              </label>
            </div>

            <h2 class="mt-8 font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.bookAppointment.stepDetails') }}</h2>
            <div class="mt-5 grid gap-4 sm:grid-cols-2">
              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookAppointment.fullName') }}</span>
                <input v-model="form.name" type="text" required :placeholder="t('publicComponents.bookAppointment.namePlaceholder')" class="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400" />
              </label>
              <label class="block">
                <span class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookAppointment.phone') }}</span>
                <input v-model="form.phone" type="tel" required :placeholder="t('publicComponents.bookAppointment.phonePlaceholder')" class="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400" />
              </label>
              <label class="block sm:col-span-2">
                <span class="mb-1.5 block text-xs font-semibold text-ink-600 dark:text-slate-300">{{ t('publicComponents.bookAppointment.email') }}</span>
                <input v-model="form.email" type="email" required :placeholder="t('publicComponents.bookAppointment.emailPlaceholder')" class="w-full rounded-xl border border-ink-200 bg-white px-4 py-3 text-sm font-medium text-ink-800 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-400" />
              </label>
            </div>

            <button type="submit" class="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-medical-600 to-teal-600 py-4 text-sm font-bold text-white shadow-lg shadow-medical-600/30 transition hover:shadow-medical-600/45 hover:brightness-110">
              {{ t('publicComponents.bookAppointment.confirm') }} <i class="bi bi-check2-circle" aria-hidden="true"></i>
            </button>
            <p class="mt-2.5 text-center text-[11px] text-ink-500 dark:text-slate-400"><i class="bi bi-shield-lock me-1 text-teal-600 dark:text-teal-400" aria-hidden="true"></i> {{ t('publicComponents.bookAppointment.noPayment') }}</p>
          </div>
        </form>

        <aside class="lg:col-span-2">
          <div class="sticky top-24 rounded-2xl border border-ink-200/70 bg-white p-6 shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
            <h3 class="font-display text-sm font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.bookAppointment.summary') }}</h3>
            <dl class="mt-4 space-y-3 text-sm">
              <div class="flex items-center justify-between gap-3">
                <dt class="text-ink-400 dark:text-slate-400">{{ t('publicComponents.bookAppointment.department') }}</dt>
                <dd class="font-semibold text-ink-800 dark:text-slate-200">{{ selectedDepartmentName || '—' }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-ink-400 dark:text-slate-400">{{ t('publicComponents.bookAppointment.doctor') }}</dt>
                <dd class="font-semibold text-ink-800 dark:text-slate-200">{{ selectedDoctorName || '—' }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-ink-400 dark:text-slate-400">{{ t('publicComponents.bookAppointment.date') }}</dt>
                <dd class="font-semibold text-ink-800 dark:text-slate-200">{{ formattedDate || '—' }}</dd>
              </div>
              <div class="flex items-center justify-between gap-3">
                <dt class="text-ink-400 dark:text-slate-400">{{ t('publicComponents.bookAppointment.time') }}</dt>
                <dd class="font-semibold text-ink-800 dark:text-slate-200">{{ form.time || '—' }}</dd>
              </div>
              <div v-if="selectedDoctor" class="flex items-center justify-between gap-3 border-t border-ink-100 pt-3 dark:border-slate-800">
                <dt class="text-ink-400 dark:text-slate-400">{{ t('publicComponents.bookAppointment.fee') }}</dt>
                <dd class="font-800 text-ink-900 dark:text-slate-100">${{ selectedDoctor.price }} <span class="text-xs font-medium text-ink-400 dark:text-slate-400">{{ t('publicComponents.bookAppointment.perVisit') }}</span></dd>
              </div>
            </dl>

            <div class="mt-6 rounded-xl bg-medical-50/70 p-4 text-xs leading-relaxed text-ink-500 dark:bg-slate-800/70 dark:text-slate-300">
              <p class="flex items-start gap-2"><i class="bi bi-lightbulb text-medical-600 dark:text-medical-400" aria-hidden="true"></i> {{ t('publicComponents.bookAppointment.tip') }}</p>
            </div>
          </div>
        </aside>
      </div>
    </section>

    <AppointmentSuccessModal :open="successOpen" :booking="lastBooking" @close="onSuccessClose" />
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHero from '../common/PageHero.vue'
import AppointmentSuccessModal from './AppointmentSuccessModal.vue'
import { departments, doctors, timeSlots } from '../../../data/publicSite.js'
import { useAuthStore } from '../../../stores/authStore'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const minDate = new Date().toISOString().split('T')[0]

const form = reactive({
  department: route.query.department ? Number(route.query.department) : '',
  doctor: route.query.doctor ? Number(route.query.doctor) : '',
  date: route.query.date || '',
  time: '',
  name: authStore.user?.name || '',
  phone: '',
  email: authStore.user?.email || '',
})

const successOpen = ref(false)
const lastBooking = ref({ doctor: '', department: '', date: '', time: '', ref: '' })

const filteredDoctors = computed(() =>
  form.department ? doctors.filter((d) => d.department === departments.find((dep) => dep.id === Number(form.department))?.name) : doctors
)

const selectedDepartmentName = computed(() => departments.find((d) => d.id === Number(form.department))?.name || '')
const selectedDoctor = computed(() => doctors.find((d) => d.id === Number(form.doctor)) || null)
const selectedDoctorName = computed(() => selectedDoctor.value?.name || '')
const formattedDate = computed(() => (form.date ? new Date(`${form.date}T00:00:00`).toLocaleDateString(undefined, { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' }) : ''))

const submit = () => {
  if (!form.department || !form.doctor || !form.date || !form.time || !form.name || !form.phone || !form.email) return
  const ref = `APT-${Date.now().toString().slice(-8)}`
  lastBooking.value = {
    doctor: selectedDoctorName.value,
    department: selectedDepartmentName.value,
    date: formattedDate.value,
    time: form.time,
    ref,
  }
  successOpen.value = true
}

const onSuccessClose = () => {
  successOpen.value = false
  router.push('/appointments')
}
</script>
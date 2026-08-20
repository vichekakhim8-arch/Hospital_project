<template>
  <div>
    <!-- Page Hero -->
    <PageHero
      :kicker="t('publicViews.appointments.kicker')"
      :title="t('publicViews.appointments.title')"
      :description="t('publicViews.appointments.description')"
      :crumbs="[{ label: t('publicViews.appointments.crumb') }]"
    />

    <!-- Main Section -->
    <section class="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-center justify-between gap-4">
        <h2 class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicViews.appointments.upcoming') }}</h2>
        <button
          @click="openBooking"
          class="inline-flex items-center gap-2 rounded-full bg-medical-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-medical-600/25 transition hover:bg-medical-700"
        >
          <i class="bi bi-plus-lg" aria-hidden="true"></i> {{ t('publicViews.appointments.newAppointment') }}
        </button>
      </div>

      <div class="mt-6">
        <AppointmentList
          :appointments="appointments"
          @cancel="cancelAppointment"
          @view="showModal"
        />
      </div>
    </section>

    <!-- Success Modal -->
    <AppointmentSuccessModal
      :open="successOpen"
      :booking="lastBooking"
      @close="successOpen = false"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHero from '@/components/public/common/PageHero.vue'
import AppointmentList from '@/components/public/appointments/AppointmentList.vue'
import AppointmentSuccessModal from '@/components/public/appointments/AppointmentSuccessModal.vue'
import { doctorSchedule, doctors } from '@/data/publicSite.js'

const route = useRoute()
const { t } = useI18n()

// Reactive appointments list
const appointments = reactive([])

// Modal state
const successOpen = ref(route.query.success === '1')
const lastBooking = ref({
  doctor: route.query.doctor || t('publicViews.appointments.yourDoctor'),
  department: route.query.department || t('publicViews.appointments.generalConsultation'),
  date: route.query.date || new Date().toLocaleDateString(),
  time: route.query.time || '—',
  ref: route.query.ref || `APT-${Date.now().toString().slice(-8)}`,
})

// Cancel an appointment
const cancelAppointment = (appointment) => {
  const index = appointments.findIndex((a) => a.ref === appointment.ref)
  if (index !== -1) appointments.splice(index, 1)
}

// Show modal with appointment details
const showModal = (appointment) => {
  lastBooking.value = { ...appointment }
  successOpen.value = true
}

// Generate a sample appointment (seed)
const seedSample = computed(() => {
  const sampleDoctor = doctors[0]
  const sampleDay = doctorSchedule[0]
  return {
    doctor: sampleDoctor.name,
    department: sampleDoctor.department,
    date: new Date(Date.now() + 2 * 86400000).toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }),
    time: '09:30 AM',
    ref: 'APT-SAMPLE-01',
    status: t('publicViews.appointments.confirmed'),
    initials: sampleDoctor.initials,
    color: sampleDoctor.color,
  }
})

// Seed initial appointment if empty
if (!appointments.length) {
  appointments.push(seedSample.value)
}

// Simulate booking a new appointment
const openBooking = () => {
  // In a real app, navigate to booking page or open a modal
  // For demo, we create a random appointment and show it
  const now = new Date()
  const future = new Date(now)
  future.setDate(future.getDate() + 3)

  const doc = doctors[Math.floor(Math.random() * doctors.length)]
  const times = ['08:45 AM', '09:30 AM', '10:15 AM', '11:00 AM', '01:30 PM', '02:15 PM', '03:00 PM', '04:30 PM']
  const time = times[Math.floor(Math.random() * times.length)]
  const dateStr = future.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
  const ref = `APT-${Date.now().toString().slice(-8)}`

  const newApt = {
    ref,
    doctor: doc.name,
    department: doc.department,
    date: dateStr,
    time,
    status: t('publicViews.appointments.confirmed'),
    initials: doc.initials,
    color: doc.color,
  }

  appointments.unshift(newApt)
  showModal(newApt)
}

// If success query param is present, open modal with the booking info
onMounted(() => {
  if (route.query.success === '1' && appointments.length) {
    showModal(appointments[0])
  }
})
</script>

<style scoped>
/* ── Tailwind-like utility classes (minimal) ── */
.font-display {
  font-family: 'Playfair Display', Georgia, serif;
}
.font-800 {
  font-weight: 800;
}
.text-ink-900 {
  color: #1a1f2b;
}
.dark .text-ink-900 {
  color: #e2e8f0;
}
.bg-medical-600 {
  background-color: #1a5fc7;
}
.hover\:bg-medical-700:hover {
  background-color: #154ba0;
}
.shadow-medical-600\/25 {
  box-shadow: 0 4px 14px rgba(26, 95, 199, 0.25);
}
.transition {
  transition: all 0.2s ease;
}
.rounded-full {
  border-radius: 9999px;
}
.max-w-4xl {
  max-width: 56rem;
}
.mx-auto {
  margin-left: auto;
  margin-right: auto;
}
.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}
.py-12 {
  padding-top: 3rem;
  padding-bottom: 3rem;
}
@media (min-width: 640px) {
  .sm\:px-6 {
    padding-left: 1.5rem;
    padding-right: 1.5rem;
  }
}
@media (min-width: 1024px) {
  .lg\:px-8 {
    padding-left: 2rem;
    padding-right: 2rem;
  }
}
.flex {
  display: flex;
}
.flex-wrap {
  flex-wrap: wrap;
}
.items-center {
  align-items: center;
}
.justify-between {
  justify-content: space-between;
}
.gap-4 {
  gap: 1rem;
}
.text-lg {
  font-size: 1.125rem;
}
.font-800 {
  font-weight: 800;
}
.text-ink-900 {
  color: #1a1f2b;
}
.dark .text-ink-900 {
  color: #e2e8f0;
}
.inline-flex {
  display: inline-flex;
}
.gap-2 {
  gap: 0.5rem;
}
.px-5 {
  padding-left: 1.25rem;
  padding-right: 1.25rem;
}
.py-2\.5 {
  padding-top: 0.625rem;
  padding-bottom: 0.625rem;
}
.text-sm {
  font-size: 0.875rem;
}
.font-bold {
  font-weight: 700;
}
.text-white {
  color: #fff;
}
.shadow-lg {
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.12);
}
.hover\:bg-medical-700:hover {
  background-color: #154ba0;
}
.mt-6 {
  margin-top: 1.5rem;
}
</style>
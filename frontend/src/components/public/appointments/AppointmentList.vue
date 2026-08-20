<template>
  <div>
    <div v-if="appointments.length" class="space-y-3">
      <article v-for="appointment in appointments" :key="appointment.ref" class="flex flex-wrap items-center gap-4 rounded-2xl border border-ink-200/70 bg-white p-5 shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
        <span class="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br text-sm font-800 text-white" :class="appointment.color || 'from-medical-500 to-teal-600'">
          {{ appointment.initials || appointment.doctor.split(' ').map((w) => w[0]).join('').slice(0, 2) }}
        </span>
        <div class="min-w-0 flex-1">
          <p class="truncate font-semibold text-ink-900 dark:text-slate-100">{{ appointment.doctor }} <span class="font-normal text-ink-400 dark:text-slate-400">· {{ appointment.department }}</span></p>
          <p class="mt-0.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-400 dark:text-slate-400">
            <span class="flex items-center gap-1"><i class="bi bi-calendar3" aria-hidden="true"></i> {{ appointment.date }}</span>
            <span class="flex items-center gap-1"><i class="bi bi-clock" aria-hidden="true"></i> {{ appointment.time }}</span>
            <span class="flex items-center gap-1 font-mono text-[11px] text-ink-400 dark:text-slate-400">#{{ appointment.ref }}</span>
          </p>
        </div>
        <span
          class="rounded-full px-3 py-1.5 text-[10px] font-bold uppercase tracking-wide"
          :class="statusClass(appointment.status)"
        >
          {{ statusLabel(appointment.status) }}
        </span>
        <button
          type="button"
          class="rounded-full border border-ink-200 px-4 py-2 text-xs font-semibold text-ink-600 transition hover:border-red-300 hover:bg-red-50 hover:text-red-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-red-400 dark:hover:bg-red-950 dark:hover:text-red-400"
          @click="$emit('cancel', appointment)"
        >
          {{ t('publicComponents.appointmentList.cancel') }}
        </button>
      </article>
    </div>

    <div v-else class="rounded-2xl border border-dashed border-ink-300 bg-white/60 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/60">
      <span class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-medical-50 text-2xl text-medical-600 dark:bg-slate-800"><i class="bi bi-calendar2-plus" aria-hidden="true"></i></span>
      <h3 class="mt-4 font-display text-lg font-800 text-ink-900 dark:text-slate-100">{{ t('publicComponents.appointmentList.emptyTitle') }}</h3>
      <p class="mx-auto mt-1 max-w-sm text-sm text-ink-500 dark:text-slate-400">{{ t('publicComponents.appointmentList.emptyMessage') }}</p>
      <RouterLink to="/book-appointment" class="mt-6 inline-flex items-center gap-2 rounded-full bg-medical-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-medical-600/25 transition hover:bg-medical-700">
        {{ t('publicComponents.appointmentList.bookFirst') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
      </RouterLink>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  appointments: { type: Array, default: () => [] },
})

defineEmits(['cancel'])

const statusClass = (status) => {
  const map = {
    'Confirmed': 'bg-emerald-50 text-emerald-600',
    'Upcoming': 'bg-medical-50 text-medical-700',
    'Completed': 'bg-ink-100 text-ink-500',
    'Cancelled': 'bg-red-50 text-red-600',
  }
  return map[status] || 'bg-ink-100 text-ink-500'
}

const statusLabel = (status) => {
  const map = {
    'Confirmed': 'publicComponents.appointmentList.status.confirmed',
    'Upcoming': 'publicComponents.appointmentList.status.upcoming',
    'Completed': 'publicComponents.appointmentList.status.completed',
    'Cancelled': 'publicComponents.appointmentList.status.cancelled',
  }
  return t(map[status] || status)
}
</script>
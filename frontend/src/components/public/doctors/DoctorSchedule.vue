<template>
  <div>
    <div class="overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-sm shadow-ink-900/5 dark:border-slate-800 dark:bg-slate-900">
      <div class="overflow-x-auto">
        <table class="w-full min-w-[520px] text-left text-sm">
          <thead>
            <tr class="border-b border-ink-100 bg-ink-50/60 text-xs font-bold uppercase tracking-wide text-ink-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
              <th class="px-5 py-3.5">{{ t('publicComponents.doctorSchedule.day') }}</th>
              <th v-if="!compact" class="px-5 py-3.5">{{ t('publicComponents.doctorSchedule.doctor') }}</th>
              <th class="px-5 py-3.5">{{ t('publicComponents.doctorSchedule.availableHours') }}</th>
              <th class="px-5 py-3.5 text-right">{{ t('publicComponents.doctorSchedule.status') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="row in rows" :key="row.day" class="border-b border-ink-100 last:border-0 dark:border-slate-800">
              <td class="px-5 py-4 font-semibold text-ink-800 dark:text-slate-200">{{ row.day }}</td>
              <td v-if="!compact" class="px-5 py-4">
                <span v-if="row.doctor" class="flex items-center gap-2.5">
                  <span class="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br text-[10px] font-800 text-white" :class="row.doctor.color">{{ row.doctor.initials }}</span>
                  <span>
                    <span class="block font-semibold text-ink-800 dark:text-slate-200">{{ row.doctor.name }}</span>
                    <span class="block text-xs text-ink-400 dark:text-slate-400">{{ row.doctor.role }}</span>
                  </span>
                </span>
                <span v-else class="text-ink-400 dark:text-slate-400">—</span>
              </td>
              <td class="px-5 py-4 text-ink-600 dark:text-slate-300">{{ row.slots }}</td>
              <td class="px-5 py-4 text-right">
                <span v-if="row.slots === 'Emergency only'" class="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-red-600 dark:bg-red-950 dark:text-red-400">
                  <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500"></span> {{ t('publicComponents.doctorSchedule.emergencyOnly') }}
                </span>
                <span v-else class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                  <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> {{ t('publicComponents.doctorSchedule.open') }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <p v-if="!compact" class="mt-4 text-xs text-ink-400 dark:text-slate-400">
      <i class="bi bi-info-circle me-1" aria-hidden="true"></i> {{ t('publicComponents.doctorSchedule.note') }}
    </p>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { doctorSchedule, doctors } from '../../../data/publicSite.js'

const { t } = useI18n()

const props = defineProps({
  doctorId: { type: Number, default: null },
  compact: { type: Boolean, default: false },
})

const rows = computed(() => {
  if (!props.doctorId) {
    return doctorSchedule.map((row) => ({ ...row, doctor: doctors.find((d) => d.id === row.doctorId) }))
  }
  const doctor = doctors.find((d) => d.id === props.doctorId)
  const schedule = doctorSchedule.filter((row) => row.doctorId === props.doctorId)
  const fallback = schedule.length
    ? schedule
    : [
        { day: 'Monday – Friday', slots: '08:00 – 17:00', doctorId: props.doctorId },
        { day: 'Saturday', slots: '09:00 – 13:00', doctorId: props.doctorId },
        { day: 'Sunday', slots: 'Emergency only', doctorId: props.doctorId },
      ]
  return fallback.map((row) => ({ ...row, doctor }))
})
</script>
<template>
  <Teleport to="body">
    <transition name="modal">
      <div v-if="open" class="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true" :aria-label="t('publicComponents.appointmentSuccessModal.ariaLabel')">
        <div class="absolute inset-0 bg-medical-950/50 backdrop-blur-sm" @click="close"></div>
        <div class="modal-card relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-900">
          <div class="bg-gradient-to-br from-teal-500 to-medical-600 px-6 py-10 text-center text-white">
            <div class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white/20 ring-8 ring-white/10">
              <i class="bi bi-check2-circle text-3xl" aria-hidden="true"></i>
            </div>
            <h2 class="mt-4 font-display text-2xl font-800 text-white">{{ t('publicComponents.appointmentSuccessModal.title') }}</h2>
            <p class="mt-1 text-sm text-medical-100">{{ t('publicComponents.appointmentSuccessModal.confirmationSent') }}</p>
          </div>

          <div class="px-6 py-6">
            <dl class="space-y-3 rounded-xl border border-ink-100 bg-ink-50/60 p-4 text-sm dark:border-slate-800 dark:bg-slate-800/60">
              <div class="flex items-center justify-between">
                <dt class="flex items-center gap-2 font-medium text-ink-500 dark:text-slate-400"><i class="bi bi-person-badge text-medical-600" aria-hidden="true"></i> {{ t('publicComponents.appointmentSuccessModal.doctor') }}</dt>
                <dd class="font-semibold text-ink-900 dark:text-slate-100">{{ booking.doctor }}</dd>
              </div>
              <div class="flex items-center justify-between">
                <dt class="flex items-center gap-2 font-medium text-ink-500 dark:text-slate-400"><i class="bi bi-hospital text-medical-600" aria-hidden="true"></i> {{ t('publicComponents.appointmentSuccessModal.department') }}</dt>
                <dd class="font-semibold text-ink-900 dark:text-slate-100">{{ booking.department }}</dd>
              </div>
              <div class="flex items-center justify-between">
                <dt class="flex items-center gap-2 font-medium text-ink-500 dark:text-slate-400"><i class="bi bi-calendar3 text-medical-600" aria-hidden="true"></i> {{ t('publicComponents.appointmentSuccessModal.date') }}</dt>
                <dd class="font-semibold text-ink-900 dark:text-slate-100">{{ booking.date }}</dd>
              </div>
              <div class="flex items-center justify-between">
                <dt class="flex items-center gap-2 font-medium text-ink-500 dark:text-slate-400"><i class="bi bi-clock text-medical-600" aria-hidden="true"></i> {{ t('publicComponents.appointmentSuccessModal.time') }}</dt>
                <dd class="font-semibold text-ink-900 dark:text-slate-100">{{ booking.time }}</dd>
              </div>
              <div class="flex items-center justify-between border-t border-ink-100 pt-3 dark:border-slate-800">
                <dt class="flex items-center gap-2 font-medium text-ink-500 dark:text-slate-400"><i class="bi bi-hash text-medical-600" aria-hidden="true"></i> {{ t('publicComponents.appointmentSuccessModal.reference') }}</dt>
                <dd class="font-mono font-bold text-teal-700 dark:text-teal-400">{{ booking.ref }}</dd>
              </div>
            </dl>

            <div class="mt-5 flex flex-col gap-2.5">
              <RouterLink to="/appointments" class="flex w-full items-center justify-center gap-2 rounded-xl bg-medical-600 py-3 text-sm font-bold text-white transition hover:bg-medical-700">
                {{ t('publicComponents.appointmentSuccessModal.viewAppointments') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
              </RouterLink>
              <button type="button" class="w-full rounded-xl border border-ink-200 py-3 text-sm font-semibold text-ink-600 transition hover:border-medical-300 hover:text-medical-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-medical-500 dark:hover:text-medical-400" @click="close">{{ t('publicComponents.appointmentSuccessModal.done') }}</button>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  open: { type: Boolean, default: false },
  booking: { type: Object, required: true },
})

const emit = defineEmits(['close'])
const close = () => emit('close')
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}
.modal-enter-active .modal-card,
.modal-leave-active .modal-card {
  transition: transform 0.2s ease;
}
.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}
.modal-enter-from .modal-card,
.modal-leave-to .modal-card {
  transform: scale(0.95);
}
</style>
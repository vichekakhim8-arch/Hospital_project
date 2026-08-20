<template>
  <button
    type="button"
    class="grid h-10 w-10 place-items-center rounded-full border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
    :class="isDark ? 'border-white/15 bg-white/5 text-ink-200 hover:border-teal-400/60 hover:bg-white/10 hover:text-white' : 'border-slate-200 bg-white text-slate-500 hover:border-teal-500 hover:bg-teal-50 hover:text-teal-600 dark:border-white/15 dark:bg-white/5 dark:text-ink-200 dark:hover:border-teal-400/60 dark:hover:bg-white/10 dark:hover:text-white'"
    :title="t(isDark ? 'app.lightMode' : 'app.darkMode')"
    :aria-label="t(isDark ? 'app.lightMode' : 'app.darkMode')"
    @click="settingsStore.toggleDark()"
  >
    <i class="bi" :class="isDark ? 'bi-sun' : 'bi-moon-stars'" aria-hidden="true"></i>
  </button>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useSettingsStore } from '../../stores/settingsStore'

const { t } = useI18n()
const settingsStore = useSettingsStore()
const isDark = computed(() => settingsStore.isDark)
</script>
<template>
  <div class="relative" ref="wrapRef">
    <button
      type="button"
      class="flex h-10 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
      :class="settingsStore.isDark ? 'border-white/15 bg-white/5 text-ink-200 hover:border-teal-400/60 hover:bg-white/10 hover:text-white' : 'border-slate-200 bg-white text-slate-600 hover:border-teal-500 hover:bg-teal-50 hover:text-teal-700 dark:border-white/15 dark:bg-white/5 dark:text-ink-200 dark:hover:border-teal-400/60 dark:hover:bg-white/10 dark:hover:text-white'"
      :aria-expanded="open"
      aria-haspopup="true"
      :aria-label="t('app.language')"
      @click="open = !open"
      @keydown.esc="open = false"
    >
      <i class="bi bi-globe2" aria-hidden="true"></i>
      <span class="uppercase">{{ settingsStore.locale }}</span>
      <i class="bi text-[9px]" :class="open ? 'bi-chevron-up' : 'bi-chevron-down'" aria-hidden="true"></i>
    </button>
    <transition name="dropdown">
      <div v-if="open" class="absolute right-0 top-full pt-2">
        <div
          class="w-44 overflow-hidden rounded-xl border py-1.5 shadow-2xl backdrop-blur-xl"
          :class="settingsStore.isDark ? 'border-white/10 bg-medical-950/95 shadow-black/50' : 'border-slate-200 bg-white shadow-slate-900/10 dark:border-white/10 dark:bg-medical-950/95 dark:shadow-black/50'"
        >
          <button
            v-for="lang in locales"
            :key="lang.code"
            type="button"
            role="menuitemradio"
            :aria-checked="settingsStore.locale === lang.code"
            class="flex w-full items-center justify-between px-4 py-2.5 text-left text-sm font-semibold transition-colors duration-150 hover:bg-slate-100 dark:hover:bg-white/10"
            :class="settingsStore.locale === lang.code ? (settingsStore.isDark ? 'text-white' : 'text-teal-700 dark:text-white') : (settingsStore.isDark ? 'text-ink-200' : 'text-slate-600 dark:text-ink-200')"
            @click="select(lang.code)"
          >
            <span>{{ lang.flag }} {{ lang.label }}</span>
            <i v-if="settingsStore.locale === lang.code" class="bi bi-check-lg text-teal-400" aria-hidden="true"></i>
          </button>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { SUPPORTED_LOCALES } from '../../i18n'
import { useSettingsStore } from '../../stores/settingsStore'

const settingsStore = useSettingsStore()
const { t, locale } = useI18n()
const open = ref(false)
const wrapRef = ref(null)
const locales = SUPPORTED_LOCALES

const select = (code) => {
  settingsStore.setLocale(code)
  locale.value = code
  open.value = false
}

const onClickOutside = (e) => {
  if (wrapRef.value && !wrapRef.value.contains(e.target)) open.value = false
}

onMounted(() => document.addEventListener('click', onClickOutside))
onBeforeUnmount(() => document.removeEventListener('click', onClickOutside))
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
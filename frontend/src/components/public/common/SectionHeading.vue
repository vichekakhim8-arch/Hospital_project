<template>
  <div class="mx-auto max-w-2xl text-center">
    <span v-if="kicker" class="inline-flex items-center gap-2 rounded-full bg-medical-50 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.14em] text-medical-700 dark:bg-slate-800 dark:text-medical-400">
      <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
      {{ kicker }}
    </span>
    <h2 class="mt-4 font-display text-3xl font-800 tracking-tight text-ink-900 text-balance sm:text-4xl dark:text-slate-100">{{ title }}</h2>
    <p v-if="description" class="mt-4 text-base leading-relaxed text-ink-500 text-balance dark:text-slate-400">{{ description }}</p>
  </div>
</template>

<script setup>
defineProps({
  kicker: { type: String, default: '' },
  title: { type: String, required: true },
  description: { type: String, default: '' },
})
</script>
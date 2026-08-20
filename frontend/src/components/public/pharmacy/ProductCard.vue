<template>
  <div class="group flex h-full flex-col overflow-hidden rounded-2xl border border-ink-200/70 bg-white shadow-sm shadow-ink-900/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-medical-900/10 dark:border-slate-800 dark:bg-slate-900">
    <div class="flex items-center justify-between gap-3 p-5">
      <span class="grid h-12 w-12 place-items-center rounded-xl text-xl" :class="product.color"><i :class="product.icon" aria-hidden="true"></i></span>
      <div class="flex items-center gap-2">
        <span v-if="product.rx" class="rounded-full bg-violet-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-violet-600 dark:bg-violet-950 dark:text-violet-400">Rx</span>
        <span class="rounded-full bg-teal-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-teal-700 dark:bg-slate-800 dark:text-teal-400">{{ product.stock }}</span>
      </div>
    </div>

    <div class="flex flex-1 flex-col px-5 pb-5">
      <h3 class="font-display text-sm font-800 leading-snug text-ink-900 dark:text-slate-100">{{ product.name }}</h3>
      <p class="mt-1 text-xs text-ink-400 dark:text-slate-400">{{ product.category }}</p>
      <p class="mt-2 flex items-center gap-1 text-xs font-semibold text-ink-700 dark:text-slate-300"><i class="bi bi-star-fill text-amber-400" aria-hidden="true"></i> {{ product.rating.toFixed(1) }}</p>

      <div class="mt-4 flex items-center justify-between border-t border-ink-100 pt-4 dark:border-slate-800">
        <span class="font-display text-lg font-800 text-ink-900 dark:text-slate-100">${{ product.price.toFixed(2) }}</span>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 rounded-full bg-medical-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-medical-700 group-hover:shadow-lg group-hover:shadow-medical-600/30"
          @click="$emit('add', product)"
        >
          <i class="bi bi-plus-lg" aria-hidden="true"></i> {{ t('publicComponents.productCard.add') }}
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

defineProps({
  product: { type: Object, required: true },
})

defineEmits(['add'])
</script>
<template>
  <Teleport to="body">
    <transition name="drawer">
      <div v-if="open" class="fixed inset-0 z-[100]" role="dialog" aria-modal="true" :aria-label="t('publicComponents.cartDrawer.ariaLabel')">
        <div class="absolute inset-0 bg-medical-950/50 backdrop-blur-sm" @click="$emit('close')"></div>
        <aside class="drawer-panel absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl dark:bg-slate-900">
          <header class="flex items-center justify-between border-b border-ink-100 px-6 py-4 dark:border-slate-800">
            <h2 class="flex items-center gap-2 font-display text-lg font-800 text-ink-900 dark:text-slate-100">
              <i class="bi bi-bag-heart text-medical-600 dark:text-medical-400" aria-hidden="true"></i> {{ t('publicComponents.cartDrawer.yourCart') }}
              <span class="rounded-full bg-medical-50 px-2 py-0.5 text-xs font-bold text-medical-700 dark:bg-slate-800 dark:text-medical-400">{{ items.length }}</span>
            </h2>
            <button type="button" class="grid h-9 w-9 place-items-center rounded-full border border-ink-200 text-ink-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-500 dark:border-slate-700 dark:text-slate-400 dark:hover:border-red-400 dark:hover:bg-red-950 dark:hover:text-red-400" :aria-label="t('publicComponents.cartDrawer.closeAria')" @click="$emit('close')">
              <i class="bi bi-x-lg text-sm" aria-hidden="true"></i>
            </button>
          </header>

          <div v-if="items.length === 0" class="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <span class="grid h-16 w-16 place-items-center rounded-full bg-ink-100 text-2xl text-ink-400 dark:bg-slate-800 dark:text-slate-400"><i class="bi bi-bag" aria-hidden="true"></i></span>
            <p class="font-display font-700 text-ink-700 dark:text-slate-300">{{ t('publicComponents.cartDrawer.emptyTitle') }}</p>
            <p class="text-sm text-ink-400 dark:text-slate-400">{{ t('publicComponents.cartDrawer.emptyText') }}</p>
            <button type="button" class="mt-2 rounded-full bg-medical-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-medical-700" @click="$emit('close')">{{ t('publicComponents.cartDrawer.browsePharmacy') }}</button>
          </div>

          <div v-else class="flex-1 space-y-3 overflow-y-auto px-6 py-5">
            <article v-for="item in items" :key="item.id" class="flex items-center gap-3 rounded-xl border border-ink-100 p-3 dark:border-slate-800">
              <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-lg" :class="item.product.color"><i :class="item.product.icon" aria-hidden="true"></i></span>
              <div class="min-w-0 flex-1">
                <p class="truncate text-sm font-bold text-ink-900 dark:text-slate-100">{{ item.product.name }}</p>
                <p class="text-xs text-ink-400 dark:text-slate-400">{{ item.product.category }}</p>
              </div>
              <div class="flex items-center gap-1.5">
                <button type="button" class="grid h-7 w-7 place-items-center rounded-full border border-ink-200 text-ink-600 transition hover:border-medical-400 hover:text-medical-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-medical-500 dark:hover:text-medical-400" :aria-label="t('publicComponents.cartDrawer.decreaseAria')" @click="$emit('decrease', item.product.id)"><i class="bi bi-dash" aria-hidden="true"></i></button>
                <span class="w-6 text-center text-sm font-bold text-ink-900 dark:text-slate-100">{{ item.qty }}</span>
                <button type="button" class="grid h-7 w-7 place-items-center rounded-full border border-ink-200 text-ink-600 transition hover:border-medical-400 hover:text-medical-600 dark:border-slate-700 dark:text-slate-300 dark:hover:border-medical-500 dark:hover:text-medical-400" :aria-label="t('publicComponents.cartDrawer.increaseAria')" @click="$emit('increase', item.product.id)"><i class="bi bi-plus" aria-hidden="true"></i></button>
              </div>
              <span class="w-14 text-right text-sm font-800 text-ink-900 dark:text-slate-100">${{ (item.product.price * item.qty).toFixed(2) }}</span>
              <button type="button" class="text-ink-300 transition hover:text-red-500 dark:text-slate-500 dark:hover:text-red-400" :aria-label="t('publicComponents.cartDrawer.removeAria')" @click="$emit('remove', item.product.id)"><i class="bi bi-trash3" aria-hidden="true"></i></button>
            </article>
          </div>

          <footer v-if="items.length > 0" class="border-t border-ink-100 px-6 py-5 dark:border-slate-800">
            <div class="space-y-1.5 text-sm">
              <div class="flex justify-between text-ink-500 dark:text-slate-400"><span>{{ t('publicComponents.cartDrawer.subtotal') }}</span><span class="font-semibold text-ink-800 dark:text-slate-200">${{ subtotal.toFixed(2) }}</span></div>
              <div class="flex justify-between text-ink-500 dark:text-slate-400"><span>{{ t('publicComponents.cartDrawer.delivery') }}</span><span class="font-semibold text-teal-600 dark:text-teal-400">{{ t('publicComponents.cartDrawer.free') }}</span></div>
              <div class="flex justify-between border-t border-dashed border-ink-200 pt-2.5 text-base font-800 text-ink-900 dark:border-slate-700 dark:text-slate-100"><span>{{ t('publicComponents.cartDrawer.total') }}</span><span>${{ subtotal.toFixed(2) }}</span></div>
            </div>
            <button type="button" class="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-medical-600 to-teal-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-medical-600/30 transition hover:brightness-110" @click="checkout">
              {{ t('publicComponents.cartDrawer.checkout') }} <i class="bi bi-arrow-right" aria-hidden="true"></i>
            </button>
            <p class="mt-2.5 text-center text-[11px] text-ink-400 dark:text-slate-400">{{ t('publicComponents.cartDrawer.checkoutNote') }}</p>
          </footer>
        </aside>
      </div>
    </transition>
  </Teleport>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  open: { type: Boolean, default: false },
  items: { type: Array, default: () => [] },
})
const emit = defineEmits(['close', 'increase', 'decrease', 'remove', 'checkout'])

const subtotal = computed(() => props.items.reduce((sum, item) => sum + item.product.price * item.qty, 0))

const checkout = () => {
  emit('checkout')
}
</script>

<style scoped>
.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.25s ease;
}
.drawer-enter-active .drawer-panel,
.drawer-leave-active .drawer-panel {
  transition: transform 0.25s ease;
}
.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}
.drawer-enter-from .drawer-panel,
.drawer-leave-to .drawer-panel {
  transform: translateX(100%);
}
</style>
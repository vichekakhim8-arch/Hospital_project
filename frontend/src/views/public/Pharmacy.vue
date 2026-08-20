<template>
  <div>
    <PageHero
      :kicker="t('publicViews.pharmacy.kicker')"
      :title="t('publicViews.pharmacy.title')"
      :description="t('publicViews.pharmacy.description')"
      :crumbs="[{ label: t('publicViews.pharmacy.crumb') }]"
    />

    <section class="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div class="flex flex-wrap items-center gap-3">
        <div class="relative min-w-0 flex-1 sm:max-w-sm">
          <i class="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-400 dark:text-slate-400" aria-hidden="true"></i>
          <input
            v-model="query"
            type="search"
            :placeholder="t('publicViews.pharmacy.searchPlaceholder')"
            class="w-full rounded-full border border-ink-200 bg-white py-3 pl-11 pr-4 text-sm text-ink-800 placeholder:text-ink-400 outline-none transition focus:border-medical-500 focus:ring-4 focus:ring-medical-500/15 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
        </div>
        <div class="flex flex-wrap gap-2">
          <button
            v-for="cat in categories"
            :key="cat"
            type="button"
            class="rounded-full px-4 py-2 text-xs font-bold transition"
            :class="category === cat ? 'bg-medical-600 text-white shadow-lg shadow-medical-600/25' : 'border border-ink-200 bg-white text-ink-600 hover:border-medical-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'"
            @click="category = category === cat ? '' : cat"
          >
            {{ cat }}
          </button>
        </div>
        <button
          type="button"
          class="ml-auto inline-flex items-center gap-2 rounded-full bg-medical-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-medical-600/25 transition hover:bg-medical-700"
          @click="cartOpen = true"
        >
          <i class="bi bi-bag-heart" aria-hidden="true"></i> {{ t('publicViews.pharmacy.cart') }}
          <span v-if="cartCount" class="grid h-5 w-5 place-items-center rounded-full bg-white text-[10px] font-bold text-medical-700">{{ cartCount }}</span>
        </button>
      </div>

      <p class="mt-4 text-sm text-ink-400 dark:text-slate-400">{{ t('publicViews.pharmacy.showing', { shown: filteredProducts.length, total: products.length }) }}</p>

      <div v-if="filteredProducts.length" class="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        <ProductCard v-for="product in filteredProducts" :key="product.id" :product="product" @add="addToCart" />
      </div>
      <div v-else class="mt-8 rounded-2xl border border-dashed border-ink-300 bg-white/60 px-6 py-16 text-center dark:border-slate-700 dark:bg-slate-900/60">
        <p class="text-ink-500 dark:text-slate-400">{{ t('publicViews.pharmacy.noResults') }}</p>
      </div>

      <div class="mt-14 grid gap-6 rounded-3xl bg-gradient-to-br from-medical-600 to-teal-600 p-8 text-white sm:p-10 lg:grid-cols-2">
        <div>
          <h2 class="font-display text-xl font-800 text-white">{{ t('publicViews.pharmacy.refillsTitle') }}</h2>
          <p class="mt-2 text-sm leading-relaxed text-medical-100">{{ t('publicViews.pharmacy.refillsText') }}</p>
        </div>
        <div class="flex items-center gap-3 lg:justify-end">
          <RouterLink to="/contact" class="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-medical-700 transition hover:bg-medical-50">
            {{ t('publicViews.pharmacy.askTeam') }} <i class="bi bi-arrow-up-right" aria-hidden="true"></i>
          </RouterLink>
        </div>
      </div>
    </section>

    <CartDrawer
      :open="cartOpen"
      :items="cart"
      @close="cartOpen = false"
      @increase="increaseQty"
      @decrease="decreaseQty"
      @remove="removeFromCart"
      @checkout="checkout"
    />
  </div>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import PageHero from '../../components/public/common/PageHero.vue'
import ProductCard from '../../components/public/pharmacy/ProductCard.vue'
import CartDrawer from '../../components/public/pharmacy/CartDrawer.vue'
import { pharmacyProducts } from '../../data/publicSite.js'

const router = useRouter()
const { t } = useI18n()
const products = pharmacyProducts
const query = ref('')
const category = ref('')
const cartOpen = ref(false)
const cart = reactive([])

const categories = computed(() => [...new Set(products.map((p) => p.category))])

const filteredProducts = computed(() => {
  const q = query.value.trim().toLowerCase()
  return products.filter((p) => {
    const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)
    const matchesCategory = !category.value || p.category === category.value
    return matchesQuery && matchesCategory
  })
})

const cartCount = computed(() => cart.reduce((sum, item) => sum + item.qty, 0))
const cartTotal = computed(() => cart.reduce((sum, item) => sum + item.product.price * item.qty, 0))

const addToCart = (product) => {
  const existing = cart.find((item) => item.product.id === product.id)
  if (existing) existing.qty += 1
  else cart.push({ product, qty: 1 })
}
const increaseQty = (id) => { const item = cart.find((i) => i.product.id === id); if (item) item.qty += 1 }
const decreaseQty = (id) => {
  const index = cart.findIndex((i) => i.product.id === id)
  if (index === -1) return
  if (cart[index].qty > 1) cart[index].qty -= 1
  else cart.splice(index, 1)
}
const removeFromCart = (id) => { const index = cart.findIndex((i) => i.product.id === id); if (index !== -1) cart.splice(index, 1) }
const checkout = () => {
  cartOpen.value = false
  cart.splice(0, cart.length)
  router.push('/contact')
}
</script>
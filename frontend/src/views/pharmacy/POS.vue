<template>
  <div class="page pos-page">
    <div class="pos-layout">
      <!-- Catalog -->
      <div class="card pos-catalog">
        <div class="toolbar">
          <div class="search-bar">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input class="form-control" type="search" v-model="search" :placeholder="t('pharmacy.pos.searchPlaceholder')" :aria-label="t('pharmacy.pos.searchAria')" />
          </div>
          <select class="form-select" v-model="catFilter" :aria-label="t('pharmacy.pos.filterCategoryAria')">
            <option value="">{{ t('pharmacy.pos.allCategories') }}</option>
            <option v-for="c in categories" :key="c.id" :value="String(c.id)">{{ c.name }}</option>
          </select>
        </div>

        <LoadingState v-if="loading" :rows="4" />
        <ErrorState v-else-if="error" :message="error" @retry="loadCatalog" />

        <div v-else class="catalog-grid">
          <button
            v-for="m in filtered"
            :key="m.id"
            class="med-tile"
            :class="{ disabled: stockOf(m) <= 0 }"
            @click="addToCart(m)"
            :disabled="stockOf(m) <= 0"
            type="button"
          >
            <div class="med-ic" :style="{background:catMetaOf(m).color}"><i class="bi" :class="catMetaOf(m).icon" aria-hidden="true"></i></div>
            <div class="med-info">
              <div class="med-name">{{ m.name }}</div>
              <div class="med-meta">{{ catNameOf(m) }}</div>
              <div class="stock-indicator" :class="{ low: stockOf(m) <= minOf(m) && minOf(m) > 0, empty: stockOf(m) <= 0 }">
                <i class="bi bi-box-seam" aria-hidden="true"></i>
                {{ t('pharmacy.pos.available', { stock: stockOf(m), unit: m.unit }) }}
              </div>
            </div>
            <div class="med-price">{{ formatCurrency(m.price) }}</div>
            <span class="quick-add" aria-hidden="true"><i class="bi bi-plus-lg"></i></span>
            <span v-if="stockOf(m) <= 0" class="oos">{{ t('pharmacy.pos.outOfStock') }}</span>
          </button>
          <div v-if="!filtered.length" class="empty-state" style="grid-column:1/-1"><i class="bi bi-search" aria-hidden="true"></i><p>{{ t('pharmacy.pos.noMedicines') }}</p></div>
        </div>
      </div>

      <!-- Cart -->
      <aside class="card pos-cart">
        <div class="cart-head">
          <div class="cart-title-group">
            <h3>{{ t('pharmacy.pos.currentSale') }}</h3>
            <span class="badge badge-primary">{{ t('pharmacy.pos.itemsCount', { count: cart.length }) }}</span>
          </div>
          <button class="clear-cart-btn" type="button" @click="clearCart" :disabled="!cart.length">
            <i class="bi bi-trash3" aria-hidden="true"></i>
            {{ t('pharmacy.pos.clearAll') }}
          </button>
        </div>

        <div v-if="cart.length" class="cart-items">
          <div v-for="item in cart" :key="item.id" class="cart-row">
            <div class="cart-row-info">
              <div class="cart-name">{{ item.name }}</div>
              <div class="cart-sub">{{ t('pharmacy.pos.each', { price: formatCurrency(item.price) }) }}</div>
            </div>
            <div class="qty-stepper">
              <button type="button" @click="dec(item)" :aria-label="t('pharmacy.pos.decreaseQty', { name: item.name })"><i class="bi bi-dash" aria-hidden="true"></i></button>
              <span>{{ item.qty }}</span>
              <button type="button" @click="inc(item)" :aria-label="t('pharmacy.pos.increaseQty', { name: item.name })"><i class="bi bi-plus" aria-hidden="true"></i></button>
            </div>
            <div class="cart-amt">{{ formatCurrency(item.qty * item.price) }}</div>
            <button class="cart-remove" type="button" @click="remove(item)" :aria-label="t('pharmacy.pos.removeFromCart', { name: item.name })"><i class="bi bi-trash" aria-hidden="true"></i></button>
          </div>
        </div>
        <div v-else class="empty-state cart-empty"><i class="bi bi-cart3" aria-hidden="true"></i><p>{{ t('pharmacy.pos.cartEmpty') }}</p></div>

        <div class="cart-foot">
          <div class="sum-row"><span>{{ t('pharmacy.pos.subtotal') }}</span><strong>{{ formatCurrency(subtotal) }}</strong></div>
          <div class="sum-row"><span>{{ t('pharmacy.pos.tax') }}</span><strong>{{ formatCurrency(tax) }}</strong></div>
          <div class="sum-row total"><span>{{ t('pharmacy.pos.total') }}</span><strong>{{ formatCurrency(grand) }}</strong></div>

          <div class="pay-methods" role="group" :aria-label="t('pharmacy.pos.paymentMethodAria')">
            <button v-for="p in methods" :key="p" class="pay-btn" :class="{active: method===p}" @click="method=p" type="button" :aria-pressed="method === p">
              <i :class="payIcon(p)" aria-hidden="true"></i> {{ methodLabel(p) }}
            </button>
          </div>

          <button class="btn btn-primary btn-block" :disabled="!cart.length || checkoutLoading" @click="checkout" type="button">
            <span v-if="checkoutLoading" class="btn-spinner" aria-hidden="true"></span>
            <template v-else><i class="bi bi-check2-circle" aria-hidden="true"></i> {{ t('pharmacy.pos.charge', { amount: formatCurrency(grand) }) }}</template>
          </button>
        </div>
      </aside>
    </div>

    <!-- Receipt modal -->
    <AppModal v-model="showReceipt" :title="t('pharmacy.pos.saleCompleted')">
      <div v-if="lastSale" class="receipt">
        <div class="receipt-head"><i class="bi bi-check-circle-fill" aria-hidden="true"></i><div><strong>{{ lastSale.invoice ?? lastSale.invoice_number ?? lastSale.id ?? '—' }}</strong><div class="muted">{{ formatDateTime(lastSale.date || lastSale.created_at) }}</div></div></div>
        <div class="receipt-sum"><span>{{ t('pharmacy.pos.totalCharged') }}</span><strong>{{ formatCurrency(lastSale.total ?? lastSale.amount ?? grand) }}</strong></div>
        <div class="muted center">{{ t('pharmacy.pos.payment', { method: methodLabel(lastSale.method), customer: lastSale.customer }) }}</div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showReceipt=false">{{ t('pharmacy.pos.close') }}</button>
        <button type="button" class="btn btn-primary" @click="printReceipt"><i class="bi bi-printer" aria-hidden="true"></i> {{ t('pharmacy.pos.print') }}</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import { getMedicines, getCategories, createSale } from '../../services/pharmacyService'
import { formatCurrency, formatDateTime, toNumber } from '../../utils/formatters.js'

const { t } = useI18n()
const toast = useToast()

const search = ref('')
const catFilter = ref('')
const cart = ref([])
const method = ref('Cash')
const methods = ['Cash', 'Card', 'Mobile']
const showReceipt = ref(false)
const lastSale = ref(null)
const checkoutLoading = ref(false)

const loading = ref(false)
const error = ref('')
const medicines = ref([])
const categories = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function loadCatalog() {
  loading.value = true
  error.value = ''
  try {
    medicines.value = toList(await getMedicines())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  try {
    categories.value = toList(await getCategories())
  } catch {
    categories.value = []
  }
}

onMounted(loadCatalog)

const catIdOf = (m) => m.category_id ?? m.categoryId ?? (typeof m.category === 'object' && m.category ? m.category.id : m.category)
const catMetaOf = (m) => {
  const cat = categories.value.find((c) => String(c.id) === String(catIdOf(m)))
  return cat || { name: '—', color: 'var(--gray-400)', icon: 'bi-question' }
}
const catNameOf = (m) => catMetaOf(m).name
const stockOf = (m) => toNumber(m.stock)
const minOf = (m) => toNumber(m.reorder_level ?? m.min_stock ?? m.min)

const methodLabel = (p) =>
  ({ Cash: t('pharmacy.pos.methodCash'), Card: t('pharmacy.pos.methodCard'), Mobile: t('pharmacy.pos.methodMobile') }[p] || p)

const filtered = computed(() =>
  medicines.value.filter(
    (m) =>
      (!search.value || m.name.toLowerCase().includes(search.value.toLowerCase())) &&
      (!catFilter.value || String(catIdOf(m)) === catFilter.value)
  )
)

const subtotal = computed(() => cart.value.reduce((s, i) => s + i.qty * i.price, 0))
const tax = computed(() => Math.round(subtotal.value * 0.05 * 100) / 100)
const grand = computed(() => Math.round((subtotal.value + tax.value) * 100) / 100)

function addToCart(m) {
  const found = cart.value.find((i) => i.id === m.id)
  if (found) {
    if (found.qty < stockOf(m)) found.qty++
  } else {
    cart.value.push({ id: m.id, name: m.name, price: m.price, qty: 1, max: stockOf(m) })
  }
}
function inc(item) { if (item.qty < item.max) item.qty++ }
function dec(item) { if (item.qty > 1) item.qty--; else remove(item) }
function remove(item) { cart.value = cart.value.filter((i) => i.id !== item.id) }
function clearCart() { cart.value = [] }
const payIcon = (p) => ({ Cash: 'bi-cash', Card: 'bi-credit-card-2-front', Mobile: 'bi-phone' }[p])

async function checkout() {
  if (!cart.value.length || checkoutLoading.value) return
  checkoutLoading.value = true
  try {
    const payload = {
      items: cart.value.map((i) => ({ medicine_id: i.id, quantity: i.qty })),
      method: method.value,
      customer: t('pharmacy.pos.walkIn'),
      subtotal: subtotal.value,
      tax: tax.value,
      total: grand.value,
    }
    const res = await createSale(payload)
    lastSale.value = res?.data ?? res ?? payload
    cart.value = []
    showReceipt.value = true
    toast.success(t('pharmacy.pos.saleCompletedToast', { invoice: lastSale.value.invoice ?? lastSale.value.invoice_number ?? '' }))
    loadCatalog()
  } catch (e) {
    toast.error(e.message)
  } finally {
    checkoutLoading.value = false
  }
}
function printReceipt() { window.print() }
</script>

<style scoped>
.pos-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 1rem;
  align-items: start;
  height: calc(100vh - var(--navbar-h) - 90px);
  min-height: 0;
  padding-bottom: 90px;
}
.pos-page { height: 100%; min-height: 0; }
@media (max-width: 1000px) {
  .pos-layout { grid-template-columns: 1fr; }
}
.pos-catalog { display: flex; min-height: 0; flex-direction: column; padding: 1.25rem; }
.pos-catalog .toolbar { flex-shrink: 0; }
.catalog-grid {
  min-height: 0;
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 0.65rem;
  align-content: start;
  overflow-y: auto;
  padding-right: 0.25rem;
}
.med-tile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.8rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  cursor: pointer;
  text-align: left;
  transition: border-color var(--transition), box-shadow var(--transition), transform var(--transition);
  font-family: inherit;
}
.med-tile:hover:not(.disabled) { border-color: var(--primary-light); box-shadow: 0 8px 18px rgba(2, 132, 199, 0.12); transform: translateY(-2px); }
.med-tile.disabled { opacity: 0.5; cursor: not-allowed; }
.med-ic {
  width: 34px; height: 34px; min-width: 34px;
  border-radius: 9px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 0.95rem;
}
.med-info { flex: 1; min-width: 0; }
.med-name { font-weight: 600; color: var(--text-strong); font-size: 13px; }
.med-meta { font-size: 11.5px; color: var(--text-muted); }
.stock-indicator { display: flex; align-items: center; gap: 0.25rem; margin-top: 0.2rem; color: var(--success-dark); font-size: 10.5px; font-weight: 600; }
.stock-indicator.low { color: var(--warning-dark); }
.stock-indicator.empty { color: var(--danger); }
.med-price { align-self: flex-start; color: var(--primary); font-size: 14px; font-weight: 800; white-space: nowrap; }
.quick-add { position: absolute; right: 0.55rem; bottom: 0.55rem; display: grid; place-items: center; width: 24px; height: 24px; border-radius: 7px; background: var(--primary-soft); color: var(--primary); font-size: 11px; transition: background var(--transition), color var(--transition), transform var(--transition); }
.med-tile:hover:not(.disabled) .quick-add { background: var(--primary); color: #fff; transform: scale(1.06); }
.oos {
  position: absolute; top: 5px; right: 5px;
  font-size: 10px; font-weight: 700; background: var(--danger-soft); color: var(--danger);
  padding: 1px 7px; border-radius: 50px;
}

.pos-cart { display: flex; min-height: 0; flex-direction: column; padding: 1.25rem 1.25rem 90px; position: relative; border-radius: 12px; }
.cart-head { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; margin-bottom: 0.9rem; }
.cart-title-group { display: flex; min-width: 0; align-items: center; gap: 0.55rem; }
.cart-head h3 { font-size: 15px; }
.clear-cart-btn { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.35rem 0.5rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); color: var(--text-muted); font: inherit; font-size: 11px; font-weight: 600; cursor: pointer; transition: border-color var(--transition), color var(--transition), background var(--transition); }
.clear-cart-btn:hover:not(:disabled) { border-color: var(--danger); background: var(--danger-soft); color: var(--danger); }
.clear-cart-btn:disabled { cursor: not-allowed; opacity: 0.45; }
.cart-items { display: flex; min-height: 0; flex: 1; flex-direction: column; gap: 0.5rem; overflow-y: auto; margin: 0 -0.25rem; padding: 0 0.25rem; }
.cart-row { display: grid; grid-template-columns: 1fr auto auto auto; gap: 0.5rem; align-items: center; padding: 0.5rem; border-radius: 8px; background: var(--surface-2); }
.cart-name { font-weight: 600; font-size: 13px; }
.cart-sub { font-size: 11.5px; color: var(--text-muted); }
.qty-stepper { display: flex; align-items: center; gap: 0.35rem; }
.qty-stepper button { width: 24px; height: 24px; border-radius: 6px; border: 1px solid var(--border); background: var(--surface); color: var(--text); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; }
.qty-stepper button:hover { border-color: var(--primary); color: var(--primary); }
.qty-stepper span { min-width: 18px; text-align: center; font-weight: 700; }
.cart-amt { font-weight: 700; font-size: 13px; min-width: 60px; text-align: right; }
.cart-remove { width: 26px; height: 26px; border: none; background: transparent; color: var(--text-muted); cursor: pointer; border-radius: 6px; }
.cart-remove:hover { background: var(--danger-soft); color: var(--danger); }
.cart-empty { border: 1px dashed var(--border); border-radius: 10px; margin-bottom: 0.9rem; padding: 1.25rem 1rem; }

.cart-foot { border-top: 1px solid var(--border); margin-top: 0.9rem; padding-top: 0.9rem; }
.sum-row { display: flex; justify-content: space-between; font-size: 13.5px; margin: 0.3rem 0; color: var(--text-muted); }
.sum-row.total { font-size: 17px; color: var(--text-strong); font-weight: 800; margin-top: 0.5rem; }
.pay-methods { display: flex; gap: 0.4rem; margin: 0.8rem 0; }
.pay-btn { flex: 1; padding: 0.45rem 0.4rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); color: var(--text-muted); font-weight: 600; font-size: 12.5px; cursor: pointer; transition: all var(--transition); display: flex; align-items: center; justify-content: center; gap: 0.3rem; }
.pay-btn.active { border-color: var(--primary); background: var(--primary-soft); color: var(--primary); }

.receipt { text-align: center; padding: 0.25rem; }
.receipt-head { display: flex; align-items: center; justify-content: center; gap: 0.6rem; margin-bottom: 0.9rem; }
.receipt-head i { font-size: 1.6rem; color: var(--success); }
.receipt-sum { font-size: 1.15rem; margin: 0.4rem 0; }
.receipt-sum strong { display: block; color: var(--text-strong); }
.center { text-align: center; }

@media (max-width: 1100px) {
  .pos-layout { grid-template-columns: 1fr; height: auto; min-height: calc(100vh - var(--navbar-h) - 90px); }
  .pos-cart { min-height: 420px; }
}
@media (max-width: 640px) {
  .pos-layout { padding-bottom: 90px; }
  .cart-head { align-items: flex-start; }
  .cart-title-group { align-items: flex-start; flex-direction: column; gap: 0.25rem; }
}

.dark .med-tile:hover:not(.disabled) { box-shadow: 0 8px 18px rgba(56, 189, 248, 0.18); }
.dark .quick-add { background: var(--primary-soft); color: var(--primary); }
.dark .cart-row { background: var(--surface-2); }
.dark .cart-empty { border-color: var(--border); }
</style>
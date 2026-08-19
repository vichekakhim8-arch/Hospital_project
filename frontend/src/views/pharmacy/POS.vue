<template>
  <div class="page">
    <PageHeader title="Point of Sale" subtitle="Dispense medicines and complete sales quickly.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="clearCart" :disabled="!cart.length">
          <i class="bi bi-x-circle" aria-hidden="true"></i>
          Clear
        </button>
      </template>
    </PageHeader>

    <div class="pos-layout">
      <!-- Catalog -->
      <div class="card pos-catalog">
        <div class="toolbar">
          <div class="search-bar">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input class="form-control" type="search" v-model="search" placeholder="Search medicines..." aria-label="Search medicines" />
          </div>
          <select class="form-select" v-model="catFilter" aria-label="Filter by category">
            <option value="">All categories</option>
            <option v-for="c in pharmacy.categories" :key="c.id" :value="c.id">{{ c.name }}</option>
          </select>
        </div>

        <div class="catalog-grid">
          <button
            v-for="m in filtered"
            :key="m.id"
            class="med-tile"
            :class="{ disabled: m.stock <= 0 }"
            @click="addToCart(m)"
            :disabled="m.stock <= 0"
            type="button"
          >
            <div class="med-ic" :style="{background:catMeta(m.categoryId).color}"><i class="bi" :class="catMeta(m.categoryId).icon" aria-hidden="true"></i></div>
            <div class="med-info">
              <div class="med-name">{{ m.name }}</div>
              <div class="med-meta">{{ catName(m.categoryId) }} &middot; {{ m.stock }} {{ m.unit }}</div>
            </div>
            <div class="med-price">{{ currency(m.price) }}</div>
            <span v-if="m.stock <= 0" class="oos">Out of stock</span>
          </button>
          <div v-if="!filtered.length" class="empty-state" style="grid-column:1/-1"><i class="bi bi-search" aria-hidden="true"></i><p>No medicines found</p></div>
        </div>
      </div>

      <!-- Cart -->
      <aside class="card pos-cart">
        <div class="cart-head">
          <h3>Current sale</h3>
          <span class="badge badge-primary">{{ cart.length }} items</span>
        </div>

        <div v-if="cart.length" class="cart-items">
          <div v-for="item in cart" :key="item.id" class="cart-row">
            <div class="cart-row-info">
              <div class="cart-name">{{ item.name }}</div>
              <div class="cart-sub">{{ currency(item.price) }} each</div>
            </div>
            <div class="qty-stepper">
              <button type="button" @click="dec(item)" :aria-label="`Decrease quantity of ${item.name}`"><i class="bi bi-dash" aria-hidden="true"></i></button>
              <span>{{ item.qty }}</span>
              <button type="button" @click="inc(item)" :aria-label="`Increase quantity of ${item.name}`"><i class="bi bi-plus" aria-hidden="true"></i></button>
            </div>
            <div class="cart-amt">{{ currency(item.qty * item.price) }}</div>
            <button class="cart-remove" type="button" @click="remove(item)" :aria-label="`Remove ${item.name} from cart`"><i class="bi bi-trash" aria-hidden="true"></i></button>
          </div>
        </div>
        <div v-else class="empty-state cart-empty"><i class="bi bi-cart3" aria-hidden="true"></i><p>Cart is empty</p></div>

        <div class="cart-foot">
          <div class="sum-row"><span>Subtotal</span><strong>{{ currency(subtotal) }}</strong></div>
          <div class="sum-row"><span>Tax (5%)</span><strong>{{ currency(tax) }}</strong></div>
          <div class="sum-row total"><span>Total</span><strong>{{ currency(grand) }}</strong></div>

          <div class="pay-methods" role="group" aria-label="Payment method">
            <button v-for="p in methods" :key="p" class="pay-btn" :class="{active: method===p}" @click="method=p" type="button" :aria-pressed="method === p">
              <i :class="payIcon(p)" aria-hidden="true"></i> {{ p }}
            </button>
          </div>

          <button class="btn btn-primary btn-block" :disabled="!cart.length" @click="checkout" type="button">
            <i class="bi bi-check2-circle" aria-hidden="true"></i> Charge {{ currency(grand) }}
          </button>
        </div>
      </aside>
    </div>

    <!-- Receipt modal -->
    <AppModal v-model="showReceipt" title="Sale completed">
      <div v-if="lastSale" class="receipt">
        <div class="receipt-head"><i class="bi bi-check-circle-fill" aria-hidden="true"></i><div><strong>{{ lastSale.invoice }}</strong><div class="muted">{{ lastSale.date }}</div></div></div>
        <div class="receipt-sum"><span>Total charged</span><strong>{{ currency(lastSale.total) }}</strong></div>
        <div class="muted center">Payment: {{ lastSale.method }} &middot; {{ lastSale.customer }}</div>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showReceipt=false">Close</button>
        <button type="button" class="btn btn-primary" @click="printReceipt"><i class="bi bi-printer" aria-hidden="true"></i> Print</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import AppModal from '../../components/common/AppModal.vue'
import { pharmacy, currency, catName, catMeta, addSale } from './data.js'

const toast = useToast()

const search = ref('')
const catFilter = ref('')
const cart = ref([])
const method = ref('Cash')
const methods = ['Cash', 'Card', 'Mobile']
const showReceipt = ref(false)
const lastSale = ref(null)

const filtered = computed(() =>
  pharmacy.medicines.filter(
    (m) =>
      (!search.value || m.name.toLowerCase().includes(search.value.toLowerCase())) &&
      (!catFilter.value || m.categoryId === Number(catFilter.value))
  )
)

const subtotal = computed(() => cart.value.reduce((s, i) => s + i.qty * i.price, 0))
const tax = computed(() => Math.round(subtotal.value * 0.05 * 100) / 100)
const grand = computed(() => Math.round((subtotal.value + tax.value) * 100) / 100)

function addToCart(m) {
  const found = cart.value.find((i) => i.id === m.id)
  if (found) {
    if (found.qty < m.stock) found.qty++
  } else {
    cart.value.push({ id: m.id, name: m.name, price: m.price, qty: 1, max: m.stock })
  }
}
function inc(item) { if (item.qty < item.max) item.qty++ }
function dec(item) { if (item.qty > 1) item.qty--; else remove(item) }
function remove(item) { cart.value = cart.value.filter((i) => i.id !== item.id) }
function clearCart() { cart.value = [] }
const payIcon = (p) => ({ Cash: 'bi-cash', Card: 'bi-credit-card-2-front', Mobile: 'bi-phone' }[p])

function checkout() {
  if (!cart.value.length) return
  const sale = addSale({ items: cart.value, method: method.value, customer: 'Walk-in' })
  lastSale.value = sale
  cart.value = []
  showReceipt.value = true
  toast.success(`Sale ${sale.invoice} completed`)
}
function printReceipt() { window.print() }
</script>

<style scoped>
.pos-layout {
  display: grid;
  grid-template-columns: 1fr 340px;
  gap: 1rem;
  align-items: start;
}
@media (max-width: 1000px) {
  .pos-layout { grid-template-columns: 1fr; }
}
.pos-catalog { padding: 1.25rem; }
.catalog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(190px, 1fr));
  gap: 0.65rem;
}
.med-tile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  padding: 0.65rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  cursor: pointer;
  text-align: left;
  transition: all var(--transition);
  font-family: inherit;
}
.med-tile:hover:not(.disabled) { border-color: var(--primary); box-shadow: var(--shadow-sm); }
.med-tile.disabled { opacity: 0.5; cursor: not-allowed; }
.med-ic {
  width: 34px; height: 34px; min-width: 34px;
  border-radius: 9px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 0.95rem;
}
.med-info { flex: 1; min-width: 0; }
.med-name { font-weight: 600; color: var(--text-strong); font-size: 13px; }
.med-meta { font-size: 11.5px; color: var(--text-muted); }
.med-price { font-weight: 700; color: var(--text-strong); font-size: 13px; }
.oos {
  position: absolute; top: 5px; right: 5px;
  font-size: 10px; font-weight: 700; background: var(--danger-soft); color: var(--danger);
  padding: 1px 7px; border-radius: 50px;
}

.pos-cart { padding: 1.25rem; position: sticky; top: 1rem; }
.cart-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.9rem; }
.cart-head h3 { font-size: 15px; }
.cart-items { display: flex; flex-direction: column; gap: 0.5rem; max-height: 320px; overflow-y: auto; margin: 0 -0.25rem; padding: 0 0.25rem; }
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
</style>

<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Point of Sale</h1>
        <p class="page-subtitle">Dispense medicines and complete sales quickly.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline" @click="clearCart" :disabled="!cart.length"><i class="bi bi-x-circle"></i> Clear</button>
      </div>
    </div>

    <div class="pos-layout">
      <!-- Catalog -->
      <div class="card pos-catalog">
        <div class="toolbar" style="margin-bottom:0.9rem">
          <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" type="search" v-model="search" placeholder="Search medicines..." /></div>
          <select class="form-select" v-model="catFilter">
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
          >
            <div class="med-ic" :style="{background:catMeta(m.categoryId).color}"><i class="bi" :class="catMeta(m.categoryId).icon"></i></div>
            <div class="med-info">
              <div class="med-name">{{ m.name }}</div>
              <div class="med-meta">{{ catName(m.categoryId) }} · {{ m.stock }} {{ m.unit }}</div>
            </div>
            <div class="med-price">{{ currency(m.price) }}</div>
            <span v-if="m.stock <= 0" class="oos">Out of stock</span>
          </button>
          <div v-if="!filtered.length" class="empty-state" style="grid-column:1/-1"><i class="bi bi-search"></i><p>No medicines found</p></div>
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
              <button @click="dec(item)"><i class="bi bi-dash"></i></button>
              <span>{{ item.qty }}</span>
              <button @click="inc(item)"><i class="bi bi-plus"></i></button>
            </div>
            <div class="cart-amt">{{ currency(item.qty * item.price) }}</div>
            <button class="cart-remove" @click="remove(item)"><i class="bi bi-trash"></i></button>
          </div>
        </div>
        <div v-else class="empty-state cart-empty"><i class="bi bi-cart3"></i><p>Cart is empty</p></div>

        <div class="cart-foot">
          <div class="sum-row"><span>Subtotal</span><strong>{{ currency(subtotal) }}</strong></div>
          <div class="sum-row"><span>Tax (5%)</span><strong>{{ currency(tax) }}</strong></div>
          <div class="sum-row total"><span>Total</span><strong>{{ currency(grand) }}</strong></div>

          <div class="pay-methods">
            <button v-for="p in methods" :key="p" class="pay-btn" :class="{active: method===p}" @click="method=p">
              <i :class="payIcon(p)"></i> {{ p }}
            </button>
          </div>

          <button class="btn btn-primary btn-block btn-lg" :disabled="!cart.length" @click="checkout">
            <i class="bi bi-check2-circle"></i> Charge {{ currency(grand) }}
          </button>
        </div>
      </aside>
    </div>

    <!-- Receipt modal -->
    <AppModal v-model="showReceipt" title="Sale completed">
      <div v-if="lastSale" class="receipt">
        <div class="receipt-head"><i class="bi bi-check-circle-fill"></i><div><strong>{{ lastSale.invoice }}</strong><div class="muted">{{ lastSale.date }}</div></div></div>
        <div class="receipt-sum"><span>Total charged</span><strong>{{ currency(lastSale.total) }}</strong></div>
        <div class="muted center">Payment: {{ lastSale.method }} · {{ lastSale.customer }}</div>
      </div>
      <div class="modal-foot">
        <button class="btn btn-outline" @click="showReceipt=false">Close</button>
        <button class="btn btn-primary" @click="printReceipt"><i class="bi bi-printer"></i> Print</button>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import AppModal from '../../components/common/AppModal.vue'
import { pharmacy, currency, catName, catMeta, addSale } from './data.js'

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
}
function printReceipt() { window.print() }
</script>

<style scoped>
.pos-layout {
  display: grid;
  grid-template-columns: 1fr 360px;
  gap: 1.25rem;
  align-items: start;
}
@media (max-width: 1000px) {
  .pos-layout { grid-template-columns: 1fr; }
}
.pos-catalog { padding: 1.25rem; }
.catalog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 0.75rem;
}
.med-tile {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.8rem;
  border: 1px solid var(--border);
  border-radius: var(--radius-sm);
  background: var(--surface);
  cursor: pointer;
  text-align: left;
  transition: all var(--transition);
  font-family: inherit;
}
.med-tile:hover:not(.disabled) { border-color: var(--primary); box-shadow: var(--shadow-sm); transform: translateY(-2px); }
.med-tile.disabled { opacity: 0.5; cursor: not-allowed; }
.med-ic {
  width: 38px; height: 38px; min-width: 38px;
  border-radius: 10px; display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.1rem;
}
.med-info { flex: 1; min-width: 0; }
.med-name { font-weight: 600; color: var(--text-strong); font-size: 0.85rem; }
.med-meta { font-size: 0.72rem; color: var(--text-muted); }
.med-price { font-weight: 700; color: var(--text-strong); font-size: 0.85rem; }
.oos {
  position: absolute; top: 6px; right: 6px;
  font-size: 0.6rem; font-weight: 700; background: var(--danger-soft); color: var(--danger);
  padding: 0.1rem 0.4rem; border-radius: 50px;
}

.pos-cart { padding: 1.25rem; position: sticky; top: 1rem; }
.cart-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
.cart-head h3 { font-size: 1rem; }
.cart-items { display: flex; flex-direction: column; gap: 0.6rem; max-height: 340px; overflow-y: auto; margin: 0 -0.25rem; padding: 0 0.25rem; }
.cart-row { display: grid; grid-template-columns: 1fr auto auto auto; gap: 0.5rem; align-items: center; padding: 0.55rem; border-radius: 10px; background: var(--surface-2); }
.cart-name { font-weight: 600; font-size: 0.82rem; }
.cart-sub { font-size: 0.7rem; color: var(--text-muted); }
.qty-stepper { display: flex; align-items: center; gap: 0.4rem; }
.qty-stepper button { width: 26px; height: 26px; border-radius: 7px; border: 1.5px solid var(--border); background: var(--surface); color: var(--text); cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 0.8rem; }
.qty-stepper button:hover { border-color: var(--primary); color: var(--primary); }
.qty-stepper span { min-width: 20px; text-align: center; font-weight: 700; }
.cart-amt { font-weight: 700; font-size: 0.82rem; min-width: 64px; text-align: right; }
.cart-remove { width: 28px; height: 28px; border: none; background: transparent; color: var(--text-muted); cursor: pointer; border-radius: 7px; }
.cart-remove:hover { background: var(--danger-soft); color: var(--danger); }
.cart-empty { border: 1px dashed var(--border); border-radius: 12px; margin-bottom: 1rem; }

.cart-foot { border-top: 1px solid var(--border); margin-top: 1rem; padding-top: 1rem; }
.sum-row { display: flex; justify-content: space-between; font-size: 0.85rem; margin: 0.35rem 0; color: var(--text-muted); }
.sum-row.total { font-size: 1.1rem; color: var(--text-strong); font-weight: 800; margin-top: 0.6rem; }
.pay-methods { display: flex; gap: 0.4rem; margin: 0.9rem 0; }
.pay-btn { flex: 1; padding: 0.55rem; border: 1.5px solid var(--border); border-radius: 10px; background: var(--surface); color: var(--text-muted); font-weight: 600; font-size: 0.78rem; cursor: pointer; transition: all var(--transition); display: flex; align-items: center; justify-content: center; gap: 0.35rem; }
.pay-btn.active { border-color: var(--primary); background: var(--primary-soft); color: var(--primary); }
.btn-lg { padding: 0.75rem 1rem; font-size: 0.95rem; }

.receipt { text-align: center; padding: 0.5rem; }
.receipt-head { display: flex; align-items: center; justify-content: center; gap: 0.6rem; margin-bottom: 1rem; }
.receipt-head i { font-size: 1.8rem; color: var(--success); }
.receipt-sum { font-size: 1.3rem; margin: 0.5rem 0; }
.receipt-sum strong { display: block; color: var(--text-strong); }
.center { text-align: center; }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

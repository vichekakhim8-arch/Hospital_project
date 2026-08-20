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
      <div class="card pos-catalog">
        <div class="toolbar">
          <MedicineSearch v-model:value="search" @update:value="onSearch" />
          <button class="btn btn-outline" type="button" @click="runSearch" :disabled="!search">
            <i class="bi bi-search" aria-hidden="true"></i> Search
          </button>
        </div>

        <div class="catalog-grid">
          <button
            v-for="m in store.medicines"
            :key="m.id"
            class="med-tile"
            :class="{ disabled: m.stock_quantity <= 0 }"
            @click="addToCart(m)"
            :disabled="m.stock_quantity <= 0"
            type="button"
          >
            <div class="med-ic" style="background: var(--primary)"><i class="bi bi-capsule" aria-hidden="true"></i></div>
            <div class="med-info">
              <div class="med-name">{{ m.name }}</div>
              <div class="med-meta">{{ m.category?.name || '—' }} &middot; {{ m.stock_quantity }} {{ m.unit }}</div>
            </div>
            <div class="med-price">{{ formatCurrency(m.price) }}</div>
            <span v-if="m.stock_quantity <= 0" class="oos">Out of stock</span>
          </button>
          <div v-if="!store.medicines.length && !searching" class="empty-state" style="grid-column:1/-1"><i class="bi bi-search" aria-hidden="true"></i><p>Type to search for medicines</p></div>
          <div v-if="searching" class="empty-state" style="grid-column:1/-1"><i class="bi bi-arrow-repeat" aria-hidden="true"></i><p>Searching…</p></div>
          <div v-if="!searching && search && !store.medicines.length" class="empty-state" style="grid-column:1/-1"><i class="bi bi-search" aria-hidden="true"></i><p>No medicines found</p></div>
        </div>
      </div>

      <aside class="card pos-cart">
        <div class="cart-head">
          <h3>Current sale</h3>
          <span class="badge badge-primary">{{ cart.length }} items</span>
        </div>

        <div v-if="cart.length" class="cart-items">
          <div v-for="item in cart" :key="item.medicine_id" class="cart-row">
            <div class="cart-row-info">
              <div class="cart-name">{{ item.name }}</div>
              <div class="cart-sub">{{ formatCurrency(item.price) }} each &middot; {{ item.stock_quantity }} in stock</div>
            </div>
            <div class="qty-stepper">
              <button type="button" @click="dec(item)" :aria-label="`Decrease quantity of ${item.name}`"><i class="bi bi-dash" aria-hidden="true"></i></button>
              <span>{{ item.quantity }}</span>
              <button type="button" @click="inc(item)" :disabled="item.quantity >= item.stock_quantity" :aria-label="`Increase quantity of ${item.name}`"><i class="bi bi-plus" aria-hidden="true"></i></button>
            </div>
            <div class="cart-amt">{{ formatCurrency(item.price * item.quantity) }}</div>
            <button class="cart-remove" type="button" @click="remove(item)" :aria-label="`Remove ${item.name} from cart`"><i class="bi bi-trash" aria-hidden="true"></i></button>
          </div>
        </div>
        <div v-else class="empty-state cart-empty"><i class="bi bi-cart3" aria-hidden="true"></i><p>Cart is empty</p></div>

        <div class="cart-foot">
          <div class="sum-row"><span>Subtotal</span><strong>{{ formatCurrency(subtotal) }}</strong></div>
          <div class="sum-row"><span>Discount</span><strong class="discount">- {{ formatCurrency(discount) }}</strong></div>
          <div class="sum-row total"><span>Total</span><strong>{{ formatCurrency(grand) }}</strong></div>

          <div class="pay-grid">
            <div class="form-group">
              <label class="form-label" for="pay-method">Payment method</label>
              <select id="pay-method" class="form-control form-select" v-model="method">
                <option v-for="m in methods" :key="m" :value="m">{{ m }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label" for="pay-amount">Amount received</label>
              <input id="pay-amount" class="form-control" type="number" min="0" step="0.01" v-model.number="paidAmount" placeholder="Full amount" />
            </div>
          </div>

          <button class="btn btn-primary btn-block" :disabled="!cart.length || submitting" @click="checkout" type="button">
            <span v-if="submitting" class="btn-spinner" aria-hidden="true"></span>
            <i v-else class="bi bi-check2-circle" aria-hidden="true"></i>
            Complete Sale {{ formatCurrency(grand) }}
          </button>
        </div>
      </aside>
    </div>

    <AppModal v-model="showReceipt" title="Sale completed">
      <Receipt :receipt="receiptData" />
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showReceipt = false">New Sale</button>
        <button type="button" class="btn btn-primary" @click="printReceipt"><i class="bi bi-printer" aria-hidden="true"></i> Print</button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import AppModal from '../../components/common/AppModal.vue'
import MedicineSearch from '../../components/pharmacy/MedicineSearch.vue'
import Receipt from '../../components/pharmacy/Receipt.vue'
import { usePharmacyStore } from '../../stores/pharmacyStore'
import { formatCurrency, formatDateTime } from '../../utils/formatters'

const toast = useToast()
const store = usePharmacyStore()

const search = ref('')
const cart = ref([])
const method = ref('cash')
const methods = ['cash', 'card', 'mobile', 'insurance']
const paidAmount = ref(null)
const discount = ref(0)
const showReceipt = ref(false)
const lastSale = ref(null)
const submitting = ref(false)
const searching = ref(false)

let searchTimer = null

const subtotal = computed(() => cart.value.reduce((s, i) => s + i.price * i.quantity, 0))
const grand = computed(() => Math.max(0, subtotal.value - (discount.value || 0)))

const receiptData = computed(() => {
  const sale = lastSale.value || {}
  return {
    title: sale.pharmacy?.name || 'SmartCare Pharmacy',
    invoice: sale.invoice_number || '',
    patient: sale.patient?.name || 'Walk-in',
    time: formatDateTime(sale.created_at),
    total: formatCurrency(sale.total),
  }
})

const onSearch = () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(runSearch, 400)
}

async function runSearch() {
  clearTimeout(searchTimer)
  searching.value = true
  try {
    await store.fetchMedicines({ search: search.value, per_page: 10 })
  } catch (error) {
    toast.error(error.message)
  } finally {
    searching.value = false
  }
}

function addToCart(m) {
  const found = cart.value.find((i) => i.medicine_id === m.id)
  if (found) {
    if (found.quantity < m.stock_quantity) found.quantity++
    else toast.warning(`Only ${m.stock_quantity} in stock`)
  } else {
    cart.value.push({ medicine_id: m.id, name: m.name, price: Number(m.price), quantity: 1, stock_quantity: m.stock_quantity })
  }
}
function inc(item) {
  if (item.quantity < item.stock_quantity) item.quantity++
  else toast.warning(`Only ${item.stock_quantity} in stock`)
}
function dec(item) {
  if (item.quantity > 1) item.quantity--
  else remove(item)
}
function remove(item) {
  cart.value = cart.value.filter((i) => i.medicine_id !== item.medicine_id)
}
function clearCart() {
  cart.value = []
  discount.value = 0
  paidAmount.value = null
}

async function checkout() {
  if (!cart.value.length) return
  if (submitting.value) return
  submitting.value = true
  try {
    const sale = await store.makeSale({
      items: cart.value.map((i) => ({ medicine_id: i.medicine_id, quantity: i.quantity })),
      payment_method: method.value,
      discount: discount.value || undefined,
      paid_amount: paidAmount.value || undefined,
    })
    lastSale.value = sale
    toast.success(`Sale ${sale.invoice_number} completed`)
    clearCart()
    showReceipt.value = true
  } catch (error) {
    toast.error(error.message)
  } finally {
    submitting.value = false
  }
}
function printReceipt() {
  window.print()
}

onMounted(async () => {
  try {
    await store.fetchMedicines({ per_page: 10 })
  } catch (error) {
    toast.error(error.message)
  }
})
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
.qty-stepper button:hover:not(:disabled) { border-color: var(--primary); color: var(--primary); }
.qty-stepper button:disabled { opacity: 0.4; cursor: not-allowed; }
.qty-stepper span { min-width: 18px; text-align: center; font-weight: 700; }
.cart-amt { font-weight: 700; font-size: 13px; min-width: 60px; text-align: right; }
.cart-remove { width: 26px; height: 26px; border: none; background: transparent; color: var(--text-muted); cursor: pointer; border-radius: 6px; }
.cart-remove:hover { background: var(--danger-soft); color: var(--danger); }
.cart-empty { border: 1px dashed var(--border); border-radius: 10px; margin-bottom: 0.9rem; padding: 1.25rem 1rem; }

.cart-foot { border-top: 1px solid var(--border); margin-top: 0.9rem; padding-top: 0.9rem; }
.sum-row { display: flex; justify-content: space-between; font-size: 13.5px; margin: 0.3rem 0; color: var(--text-muted); }
.sum-row .discount { color: var(--danger); }
.sum-row.total { font-size: 17px; color: var(--text-strong); font-weight: 800; margin-top: 0.5rem; }
.pay-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; margin: 0.8rem 0; }
.pay-grid .form-label { font-size: 12px; }
</style>
<script setup>
defineProps({
  items: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <aside class="pos-cart card card-pad">
    <div class="cart-header">
      <h3>Prescription cart</h3>
      <span class="badge badge-primary">{{ items.length }} items</span>
    </div>

    <div v-if="items.length" class="cart-list">
      <div v-for="item in items" :key="item.id" class="cart-item">
        <div>
          <strong>{{ item.name }}</strong>
          <small>{{ item.qty }} × {{ item.price }}</small>
        </div>
        <span>{{ item.total }}</span>
      </div>
    </div>

    <div v-else class="cart-empty">
      <i class="bi bi-bag-plus" aria-hidden="true"></i>
      <p>No medicines added</p>
    </div>

    <div class="totals">
      <div><span>Subtotal</span><strong>$420.00</strong></div>
      <div><span>Tax</span><strong>$21.00</strong></div>
      <div class="grand-total"><span>Total</span><strong>$441.00</strong></div>
    </div>
  </aside>
</template>

<style scoped>
.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  margin-bottom: 0.9rem;
}

.cart-header h3 {
  margin: 0;
  font-size: 15px;
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 0.9rem;
}

.cart-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.8rem;
  padding: 0.55rem 0.7rem;
  border-radius: 8px;
  background: var(--surface-2);
  font-size: 13px;
}

.cart-item strong,
.cart-item small {
  display: block;
}

.cart-item small {
  color: var(--text-muted);
  font-size: 11.5px;
}

.cart-item > span {
  font-weight: 700;
  color: var(--text-strong);
}

.cart-empty {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 0.4rem;
  padding: 1.25rem 1rem;
  margin-bottom: 0.9rem;
  color: var(--text-muted);
  border: 1px dashed var(--border);
  border-radius: 10px;
}

.cart-empty i {
  font-size: 1.3rem;
  color: var(--gray-300);
}

.cart-empty p {
  margin: 0;
  font-size: 13px;
}

.totals {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
}

.totals div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 0.3rem 0;
  color: var(--text-muted);
  font-size: 13.5px;
}

.totals .grand-total {
  font-size: 16px;
  color: var(--text-strong);
  font-weight: 800;
}
</style>

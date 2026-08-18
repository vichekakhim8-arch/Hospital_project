<script setup>
defineProps({
  items: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <aside class="pos-cart card">
    <div class="cart-header">
      <h3>Prescription cart</h3>
      <span>{{ items.length }} items</span>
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

    <div v-else class="empty-state">
      <i class="bi bi-bag-plus"></i>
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
.pos-cart {
  padding: 1rem;
}

.cart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  margin-bottom: 1rem;
}

.cart-header h3 {
  margin: 0;
  font-size: 1rem;
}

.cart-header span {
  color: var(--text-muted);
  font-size: 0.75rem;
}

.cart-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.cart-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.7rem 0.8rem;
  border-radius: 12px;
  background: var(--surface-2);
}

.cart-item strong,
.cart-item small {
  display: block;
}

.cart-item small {
  color: var(--text-muted);
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1.5rem 1rem;
  color: var(--text-muted);
  border: 1px dashed var(--border);
  border-radius: 12px;
}

.totals {
  margin-top: 1rem;
  border-top: 1px solid var(--border);
  padding-top: 1rem;
}

.totals div {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin: 0.45rem 0;
  color: var(--text-muted);
}

.totals .grand-total {
  font-size: 1rem;
  color: var(--text-strong);
  font-weight: 800;
}
</style>

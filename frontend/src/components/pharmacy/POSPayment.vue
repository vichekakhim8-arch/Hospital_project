<script setup>
defineProps({
  total: {
    type: Number,
    default: 0
  }
})
</script>

<template>
  <div class="payment-card card card-pad">
    <div class="payment-header">
      <h3>Payment</h3>
      <span class="badge badge-primary">Card/ Cash</span>
    </div>

    <div class="payment-form">
      <label class="field">
        <span>Method</span>
        <select>
          <option>Cash</option>
          <option>Card</option>
          <option>Insurance</option>
        </select>
      </label>

      <label class="field">
        <span>Amount received</span>
        <input type="number" :value="total" />
      </label>
    </div>

    <button type="button" class="btn btn-primary btn-block">Complete Payment</button>
  </div>
</template>

<style scoped>
.payment-card {
  width: 100%;
}

.payment-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.payment-header h3 {
  margin: 0;
}

.payment-form {
  display: grid;
  gap: 0.9rem;
  margin-bottom: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.field span {
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  font-weight: 700;
}

input,
select {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--text-strong);
  padding: 0.8rem 0.9rem;
  font: inherit;
}
</style>

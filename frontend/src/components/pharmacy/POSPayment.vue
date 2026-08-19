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
      <div class="form-group">
        <label class="form-label" for="pay-method">Method</label>
        <select id="pay-method" class="form-control form-select">
          <option>Cash</option>
          <option>Card</option>
          <option>Insurance</option>
        </select>
      </div>

      <div class="form-group">
        <label class="form-label" for="pay-amount">Amount received</label>
        <input id="pay-amount" class="form-control" type="number" :value="total" />
      </div>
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
  margin-bottom: 0.9rem;
}

.payment-header h3 {
  margin: 0;
  font-size: 15px;
}

.payment-form {
  display: grid;
  gap: 0.75rem;
  margin-bottom: 1rem;
}
</style>

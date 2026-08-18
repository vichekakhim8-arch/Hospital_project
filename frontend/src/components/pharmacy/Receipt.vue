<script setup>
defineProps({
  receipt: {
    type: Object,
    default: () => ({})
  }
})
</script>

<template>
  <div class="receipt card card-pad">
    <div class="receipt-head">
      <div>
        <p class="eyebrow">Receipt</p>
        <h3>{{ receipt.title || 'SmartCare Pharmacy' }}</h3>
      </div>
      <span class="badge badge-success">Paid</span>
    </div>

    <div class="receipt-body">
      <div class="row"><span>Invoice</span><strong>{{ receipt.invoice || '#INV-2014' }}</strong></div>
      <div class="row"><span>Patient</span><strong>{{ receipt.patient || 'John Carter' }}</strong></div>
      <div class="row"><span>Time</span><strong>{{ receipt.time || '2026-08-18 14:25' }}</strong></div>
      <div class="row"><span>Total</span><strong>{{ receipt.total || '$441.00' }}</strong></div>
    </div>
  </div>
</template>

<style scoped>
.receipt {
  width: 100%;
}

.receipt-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1rem;
}

.eyebrow {
  margin: 0 0 0.2rem;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.receipt-body {
  display: grid;
  gap: 0.55rem;
}

.row {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.55rem 0;
  border-bottom: 1px dashed var(--border);
}

.row span {
  color: var(--text-muted);
}

.row strong {
  color: var(--text-strong);
}
</style>

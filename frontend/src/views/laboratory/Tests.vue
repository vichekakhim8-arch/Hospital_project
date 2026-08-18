<template>
  <div class="page laboratory-tests">
    <header class="page-header">
      <div class="page-heading">
        <p class="eyebrow">Test catalog</p>
        <h1 class="page-title">Available diagnostics</h1>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-sliders"></i>
          Manage tests
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-plus-lg"></i>
          Add test
        </button>
      </div>
    </header>

    <section class="test-grid">
      <div v-for="test in tests" :key="test.id" class="test-card card card-hover">
        <div class="test-top">
          <div class="icon-box" :style="{ background: test.color }">
            <i :class="test.icon"></i>
          </div>
          <span class="badge badge-primary">{{ test.category }}</span>
        </div>

        <h3>{{ test.name }}</h3>
        <p>{{ test.description }}</p>

        <div class="meta-row">
          <span><i class="bi bi-clock-history"></i> {{ test.turnaround }}</span>
          <span><i class="bi bi-currency-dollar"></i> {{ test.price }}</span>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const tests = [
  { id: 1, name: 'Complete Blood Count', category: 'Hematology', description: 'Evaluates red blood cells, white cells, and platelet count.', turnaround: '2 hours', price: '$35', icon: 'bi bi-droplet-half', color: 'linear-gradient(135deg, #2a7de1, #60a5fa)' },
  { id: 2, name: 'Liver Function Test', category: 'Biochemistry', description: 'Measures liver enzymes and metabolic function.', turnaround: '3 hours', price: '$42', icon: 'bi bi-flask', color: 'linear-gradient(135deg, #10b981, #34d399)' },
  { id: 3, name: 'Blood Culture', category: 'Microbiology', description: 'Detects bloodstream infections and bacteria growth.', turnaround: '24 hours', price: '$68', icon: 'bi bi-bug', color: 'linear-gradient(135deg, #8b5cf6, #c084fc)' },
  { id: 4, name: 'Urinalysis', category: 'General', description: 'Checks for infection, sugar, protein, and hydration status.', turnaround: '1 hour', price: '$20', icon: 'bi bi-capsule-pill', color: 'linear-gradient(135deg, #f59e0b, #fbbf24)' },
  { id: 5, name: 'Thyroid Panel', category: 'Endocrine', description: 'Assesses thyroid hormone balance and function.', turnaround: '4 hours', price: '$48', icon: 'bi bi-activity', color: 'linear-gradient(135deg, #0ea5e9, #38bdf8)' },
  { id: 6, name: 'Vitamin D', category: 'Nutritional', description: 'Measures vitamin D status and deficiency risk.', turnaround: '5 hours', price: '$45', icon: 'bi bi-sun', color: 'linear-gradient(135deg, #f97316, #fb923c)' },
]
</script>

<style scoped>
.laboratory-tests {
  max-width: 1420px;
  margin: 0 auto;
}

.eyebrow {
  margin: 0 0 0.35rem;
  font-size: 0.7rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--text-muted);
  font-weight: 700;
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.page-title {
  margin: 0;
  font-size: clamp(1.75rem, 2vw, 2.3rem);
}

.test-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1rem;
}

.test-card {
  padding: 1rem 1.1rem;
}

.test-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.7rem;
  margin-bottom: 1rem;
}

.icon-box {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #fff;
  font-size: 1.3rem;
  box-shadow: 0 12px 22px rgba(42,125,225,0.18);
}

.test-card h3 {
  font-size: 1.08rem;
  margin: 0 0 0.55rem;
}

.test-card p {
  margin: 0;
  color: var(--text-muted);
  line-height: 1.55;
  font-size: 0.8rem;
}

.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  margin-top: 1rem;
  padding-top: 0.8rem;
  border-top: 1px solid var(--border);
  color: var(--text-muted);
  font-size: 0.72rem;
}

.meta-row span {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

@media (max-width: 560px) {
  .page-header {
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
  }

  .page-actions .btn {
    flex: 1;
  }
}
</style>

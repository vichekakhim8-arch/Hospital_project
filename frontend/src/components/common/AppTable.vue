<script setup>
defineProps({
  headers: {
    type: Array,
    default: () => []
  },
  items: {
    type: Array,
    default: () => []
  },
  emptyText: {
    type: String,
    default: 'No records found.'
  },
  striped: {
    type: Boolean,
    default: true
  },
  hover: {
    type: Boolean,
    default: true
  }
})
</script>

<template>
  <div class="table-shell card">
    <div v-if="items.length === 0" class="empty-state">
      <i class="bi bi-inboxes"></i>
      <p>{{ emptyText }}</p>
    </div>

    <table v-else :class="['data-table', { striped, hover }]">
      <thead>
        <tr>
          <th v-for="header in headers" :key="header">{{ header }}</th>
        </tr>
      </thead>
      <tbody>
        <slot :items="items" />
      </tbody>
    </table>
  </div>
</template>

<style scoped>
.table-shell {
  overflow: hidden;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  background: var(--surface);
}

.data-table thead th {
  text-align: left;
  padding: 0.92rem 1rem;
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
  background: rgba(15, 23, 42, 0.02);
  border-bottom: 1px solid var(--border);
}

.data-table tbody :deep(td) {
  padding: 0.9rem 1rem;
  border-bottom: 1px solid var(--border);
  color: var(--text);
  vertical-align: middle;
}

.data-table.striped tbody :deep(tr:nth-child(even)) {
  background: rgba(15, 23, 42, 0.015);
}

.data-table.hover tbody :deep(tr:hover) {
  background: rgba(42, 125, 225, 0.03);
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-direction: column;
  gap: 0.6rem;
  padding: 2.2rem 1rem;
  color: var(--text-muted);
  text-align: center;
}

.empty-state i {
  font-size: 1.8rem;
  color: var(--primary-light);
}

.empty-state p {
  margin: 0;
  font-weight: 600;
}
</style>

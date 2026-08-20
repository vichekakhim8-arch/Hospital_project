<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, default: '' },
  icon: { type: String, default: '' },
})

/* Keys are normalized (lowercase) so any casing from the API matches. */
const STATUS_MAP = {
  active: { cls: 'badge-success', icon: 'bi bi-check-circle' },
  admitted: { cls: 'badge-info', icon: 'bi bi-hospital' },
  discharged: { cls: 'badge-info', icon: 'bi bi-box-arrow-down' },
  pending: { cls: 'badge-warning', icon: 'bi bi-hourglass-split' },
  confirmed: { cls: 'badge-success', icon: 'bi bi-check-circle' },
  completed: { cls: 'badge-success', icon: 'bi bi-check2-circle' },
  cancelled: { cls: 'badge-danger', icon: 'bi bi-x-circle' },
  critical: { cls: 'badge-danger', icon: 'bi bi-exclamation-triangle' },
  inactive: { cls: 'badge-muted', icon: 'bi bi-circle' },
  'in stock': { cls: 'badge-success', icon: 'bi bi-box-seam' },
  'out of stock': { cls: 'badge-danger', icon: 'bi bi-box-seam' },
  low: { cls: 'badge-warning', icon: 'bi bi-exclamation-triangle' },
  'on duty': { cls: 'badge-success', icon: 'bi bi-patch-check' },
  'on leave': { cls: 'badge-warning', icon: 'bi bi-pause-circle' },
  offline: { cls: 'badge-muted', icon: 'bi bi-power' },
  available: { cls: 'badge-success', icon: 'bi bi-circle-fill' },
  busy: { cls: 'badge-warning', icon: 'bi bi-circle-fill' },
  paid: { cls: 'badge-success', icon: 'bi bi-check-circle' },
  unpaid: { cls: 'badge-warning', icon: 'bi bi-hourglass-split' },
  overdue: { cls: 'badge-danger', icon: 'bi bi-exclamation-triangle' },
  refunded: { cls: 'badge-muted', icon: 'bi bi-arrow-counterclockwise' },
  approved: { cls: 'badge-success', icon: 'bi bi-check-circle' },
  rejected: { cls: 'badge-danger', icon: 'bi bi-x-circle' },
  'in progress': { cls: 'badge-info', icon: 'bi bi-arrow-repeat' },
  scheduled: { cls: 'badge-info', icon: 'bi bi-calendar-check' },
  waiting: { cls: 'badge-warning', icon: 'bi bi-hourglass-split' },
  registered: { cls: 'badge-info', icon: 'bi bi-person-check' },
  dispensed: { cls: 'badge-success', icon: 'bi bi-capsule' },
  delivered: { cls: 'badge-success', icon: 'bi bi-box-seam' },
  ready: { cls: 'badge-success', icon: 'bi bi-clipboard2-check' },
  new: { cls: 'badge-info', icon: 'bi bi-stars' },
  served: { cls: 'badge-success', icon: 'bi bi-check2-circle' },
  'in consultation': { cls: 'badge-info', icon: 'bi bi-person-video3' },
  open: { cls: 'badge-success', icon: 'bi bi-unlock' },
  closed: { cls: 'badge-muted', icon: 'bi bi-lock' },
  enabled: { cls: 'badge-success', icon: 'bi bi-check-circle' },
  disabled: { cls: 'badge-muted', icon: 'bi bi-circle' },
}

const resolved = computed(() => {
  const key = String(props.status || '').trim().toLowerCase()
  return STATUS_MAP[key] || { cls: 'badge-muted', icon: '' }
})

const iconClass = computed(() => props.icon || resolved.value.icon)
</script>

<template>
  <span class="badge" :class="resolved.cls">
    <i v-if="iconClass" :class="iconClass" aria-hidden="true"></i>
    <span>{{ status || '—' }}</span>
  </span>
</template>
<script setup>
import { computed } from 'vue'

const props = defineProps({
  status: { type: String, default: '' },
  icon: { type: String, default: '' },
})

const STATUS_MAP = {
  Active: { cls: 'badge-success', icon: 'bi bi-check-circle' },
  Admitted: { cls: 'badge-info', icon: 'bi bi-hospital' },
  Discharged: { cls: 'badge-muted', icon: 'bi bi-box-arrow-down' },
  Pending: { cls: 'badge-warning', icon: 'bi bi-hourglass-split' },
  Confirmed: { cls: 'badge-success', icon: 'bi bi-check-circle' },
  Completed: { cls: 'badge-info', icon: 'bi bi-check2-circle' },
  Cancelled: { cls: 'badge-danger', icon: 'bi bi-x-circle' },
  Critical: { cls: 'badge-danger', icon: 'bi bi-exclamation-triangle' },
  Inactive: { cls: 'badge-muted', icon: 'bi bi-circle' },
  'In Stock': { cls: 'badge-success', icon: 'bi bi-box-seam' },
  Low: { cls: 'badge-danger', icon: 'bi bi-exclamation-triangle' },
  'On Duty': { cls: 'badge-success', icon: 'bi bi-patch-check' },
  'On Leave': { cls: 'badge-warning', icon: 'bi bi-pause-circle' },
  Offline: { cls: 'badge-muted', icon: 'bi bi-power' },
  Available: { cls: 'badge-success', icon: 'bi bi-circle-fill' },
  Busy: { cls: 'badge-danger', icon: 'bi bi-circle-fill' },
}

const resolved = computed(() => STATUS_MAP[props.status] || { cls: 'badge-muted', icon: '' })
const iconClass = computed(() => props.icon || resolved.value.icon)
</script>

<template>
  <span class="badge" :class="resolved.cls">
    <i v-if="iconClass" :class="iconClass" aria-hidden="true"></i>
    <span>{{ status || '—' }}</span>
  </span>
</template>
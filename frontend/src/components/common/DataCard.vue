<script setup>
import StatusBadge from './StatusBadge.vue'

defineProps({
  avatar: { type: String, default: '' },
  avatarIcon: { type: String, default: '' },
  avatarColor: { type: String, default: '' },
  title: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  idTag: { type: String, default: '' },
  status: { type: String, default: '' },
  statusLabel: { type: String, default: '' },
  statusClass: { type: String, default: '' },
})
</script>

<template>
  <div class="entity-card card card-hover">
    <div class="entity-card-head">
      <div class="entity-avatar" :style="avatarColor ? { background: avatarColor } : undefined">
        <i v-if="avatarIcon" :class="avatarIcon" aria-hidden="true"></i>
        <span v-else-if="avatar">{{ avatar }}</span>
      </div>
      <div class="entity-card-id">
        <div class="entity-card-title" :title="title">{{ title }}</div>
        <div v-if="subtitle" class="entity-card-sub" :title="subtitle">{{ subtitle }}</div>
        <div v-if="idTag" class="entity-card-id-tag">{{ idTag }}</div>
      </div>
      <StatusBadge v-if="status && !statusClass" :status="status" />
      <span v-else-if="status" class="badge" :class="statusClass">{{ statusLabel || status }}</span>
    </div>

    <div v-if="$slots.default" class="entity-card-body">
      <slot />
    </div>

    <div v-if="$slots.actions" class="entity-card-actions">
      <slot name="actions" />
    </div>
  </div>
</template>
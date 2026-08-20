<script setup>
import CardThemeSwitcher from './CardThemeSwitcher.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
})
</script>

<template>
  <header class="page-header">
    <div class="page-heading">
      <h1 class="page-title">{{ title }}</h1>
      <p v-if="subtitle" class="page-subtitle">{{ subtitle }}</p>
    </div>
    <div class="page-actions">
      <CardThemeSwitcher />
      <slot name="actions" />
    </div>
  </header>
</template>
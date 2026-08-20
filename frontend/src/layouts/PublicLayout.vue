<template>
  <div class="public-site">
    <PublicHeader />
    <main id="main" class="min-h-screen pt-18"><RouterView /></main>
    <PublicFooter />
  </div>
</template>

<script setup>
import PublicHeader from '../components/public/common/PublicHeader.vue'
import PublicFooter from '../components/public/common/PublicFooter.vue'
</script>

<style>
.public-site { min-height: 100vh; background: var(--color-background, #f8fafc); color: var(--color-text, #0f172a); }
.dark .public-site { background: var(--color-background); }
</style>
<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="auth-layout">
    <div class="auth-blob auth-blob--1" aria-hidden="true"></div>
    <div class="auth-blob auth-blob--2" aria-hidden="true"></div>

    <div class="auth-card-wrap">
      <RouterView />
    </div>
  </div>
</template>

<style scoped>
.auth-layout {
  position: fixed;
  inset: 0;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
  overflow-y: auto;
  background:
    radial-gradient(1100px 560px at 100% -10%, rgba(2, 132, 199, 0.10), transparent 60%),
    radial-gradient(820px 460px at -10% 110%, rgba(13, 148, 136, 0.10), transparent 55%),
    linear-gradient(145deg, #f2f7fb 0%, #ffffff 100%);
  font-family: var(--font);
}

.auth-card-wrap {
  width: 100%;
  max-width: 430px;
  margin: auto;
  position: relative;
  z-index: 2;
}

.auth-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(70px);
  opacity: 0.5;
  z-index: 0;
  pointer-events: none;
}

.auth-blob--1 {
  width: 340px;
  height: 340px;
  background: rgba(2, 132, 199, 0.22);
  top: -120px;
  right: -80px;
}

.auth-blob--2 {
  width: 300px;
  height: 300px;
  background: rgba(15, 23, 42, 0.10);
  bottom: -120px;
  left: -60px;
}

@media (max-width: 480px) {
  .auth-layout {
    padding: 1rem;
  }
}
</style>
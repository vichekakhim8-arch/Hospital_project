<script setup>
import { RouterView } from 'vue-router'
</script>

<template>
  <div class="auth-layout">
    <div class="auth-blob auth-blob--1"></div>
    <div class="auth-blob auth-blob--2"></div>

    <div class="auth-card-wrap">
      <RouterView />
    </div>
  </div>
</template>

<style>
/* ── Bootstrap & Icons ── */
@import url('https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css');
@import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css');

/* ── Fonts: Inter + Noto Sans Khmer ── */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Noto+Sans+Khmer:wght@300;400;500;600;700&display=swap');

:root {
  /* Brand palette */
  --primary: #2563EB;        /* Medical Blue */
  --primary-dark: #1d4ed8;
  --primary-light: #eff6ff;
  --navy: #0F172A;           /* Deep Navy */

  /* Neutrals */
  --gray-50: #f8fafc;
  --gray-100: #f1f5f9;
  --gray-200: #e2e8f0;
  --gray-300: #cbd5e1;
  --gray-400: #94a3b8;
  --gray-500: #64748b;
  --gray-600: #475569;
  --gray-700: #334155;
  --gray-800: #1e293b;
  --gray-900: #0F172A;

  --radius: 16px;
  --shadow-card: 0 20px 60px -12px rgba(15, 23, 42, 0.18);
  --shadow-input: 0 2px 8px rgba(15, 23, 42, 0.05);
  --transition: 0.25s ease;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html,
body {
  height: 100%;
}

body {
  font-family: 'Inter', 'Noto Sans Khmer', -apple-system, BlinkMacSystemFont, sans-serif;
  background: var(--gray-100);
  color: var(--gray-800);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* ── Layout: full-screen, fixed to escape scaffold #app constraints ── */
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
    radial-gradient(1200px 600px at 100% -10%, rgba(37, 99, 235, 0.10), transparent 60%),
    radial-gradient(900px 500px at -10% 110%, rgba(37, 99, 235, 0.08), transparent 55%),
    linear-gradient(145deg, #eef2f9 0%, #f8fafc 100%);
  font-family: 'Inter', 'Noto Sans Khmer', sans-serif;
}

.auth-card-wrap {
  width: 100%;
  max-width: 440px;
  margin: auto;
  position: relative;
  z-index: 2;
}

/* Soft decorative blobs */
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
  background: rgba(37, 99, 235, 0.25);
  top: -120px;
  right: -80px;
}

.auth-blob--2 {
  width: 300px;
  height: 300px;
  background: rgba(15, 23, 42, 0.12);
  bottom: -120px;
  left: -60px;
}

@media (max-width: 480px) {
  .auth-layout {
    padding: 1rem;
  }
}

/* ── Dark mode ── */
@media (prefers-color-scheme: dark) {
  body {
    background: #0b1120;
  }

  .auth-layout {
    background:
      radial-gradient(1200px 600px at 100% -10%, rgba(37, 99, 235, 0.18), transparent 60%),
      radial-gradient(900px 500px at -10% 110%, rgba(37, 99, 235, 0.12), transparent 55%),
      linear-gradient(145deg, #0b1120 0%, #111a2e 100%);
  }
}
</style>

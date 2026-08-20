<script setup>
import { ref } from 'vue'

const navItems = [
  { label: 'Overview', icon: 'bi-grid-1x2-fill', active: true },
  { label: 'Appointments', icon: 'bi-calendar-check' },
  { label: 'Patients', icon: 'bi-people-fill' },
  { label: 'Doctors', icon: 'bi-person-badge-fill' },
  { label: 'Pharmacy', icon: 'bi-capsule-pill' },
  { label: 'Queue', icon: 'bi-clipboard2-pulse-fill' },
  { label: 'Reports', icon: 'bi-bar-chart-fill' }
]

const sidebarOpen = ref(true)
</script>

<template>
  <div class="dashboard-shell">
    <aside :class="['sidebar', { collapsed: !sidebarOpen }]">
      <div class="brand-wrap">
        <div class="brand-mark">H</div>
        <div v-if="sidebarOpen" class="brand-text">
          <strong>SmartCare</strong>
          <small>Hospital</small>
        </div>
      </div>

      <nav class="nav-menu">
        <button
          v-for="item in navItems"
          :key="item.label"
          type="button"
          :class="['nav-item', { active: item.active }]"
        >
          <i :class="item.icon"></i>
          <span v-if="sidebarOpen">{{ item.label }}</span>
        </button>
      </nav>

      <div class="sidebar-footer" v-if="sidebarOpen">
        <div class="mini-user">
          <div class="avatar">DR</div>
          <div>
            <strong>Dr. Aisha</strong>
            <small>Administrator</small>
          </div>
        </div>
      </div>
    </aside>

    <main class="main-panel">
      <header class="topbar">
        <div class="topbar-left">
          <button type="button" class="icon-btn" @click="sidebarOpen = !sidebarOpen">
            <i class="bi bi-list"></i>
          </button>
          <div>
            <p class="eyebrow">Welcome back</p>
            <h2>Healthcare dashboard</h2>
          </div>
        </div>

        <div class="topbar-right">
          <button type="button" class="icon-btn muted">
            <i class="bi bi-bell"></i>
          </button>
          <button type="button" class="icon-btn muted">
            <i class="bi bi-gear"></i>
          </button>
        </div>
      </header>

      <div class="content-wrap">
        <slot />
      </div>
    </main>
  </div>
</template>

<style scoped>
.dashboard-shell {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
}

.sidebar {
  width: var(--sidebar-w);
  background: linear-gradient(180deg, rgba(16, 24, 40, 0.98), rgba(15, 23, 42, 0.9));
  color: #e2e8f0;
  padding: 1.1rem 0.8rem;
  transition: width 0.25s ease;
  border-right: 1px solid rgba(255, 255, 255, 0.05);
}

.sidebar.collapsed {
  width: var(--sidebar-w-collapsed);
}

.brand-wrap {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.5rem 0.7rem 1.1rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-mark {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-weight: 800;
  background: linear-gradient(135deg, #5eead4, #0284c7);
  color: #fff;
}

.brand-text {
  display: flex;
  flex-direction: column;
}

.brand-text strong {
  color: #fff;
  line-height: 1.2;
}

.brand-text small {
  color: rgba(226, 232, 240, 0.7);
}

.nav-menu {
  margin-top: 1.1rem;
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.nav-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.8rem 0.8rem;
  border: none;
  border-radius: 12px;
  background: transparent;
  color: rgba(226, 232, 240, 0.8);
  font-weight: 600;
  text-align: left;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-item i {
  font-size: 1rem;
}

.nav-item:hover,
.nav-item.active {
  background: rgba(42, 125, 225, 0.18);
  color: #fff;
}

.sidebar-footer {
  margin-top: auto;
  padding: 1rem 0.35rem 0.2rem;
}

.mini-user {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.7rem 0.5rem;
  border-radius: 12px;
  background: rgba(255, 255, 255, 0.04);
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  font-size: 0.72rem;
  font-weight: 800;
  background: rgba(103, 232, 249, 0.18);
  color: #67e8f9;
}

.mini-user strong,
.mini-user small {
  display: block;
}

.mini-user small {
  color: rgba(226, 232, 240, 0.7);
}

.main-panel {
  flex: 1;
  min-width: 0;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1.2rem 1.5rem 1rem;
  background: rgba(255, 255, 255, 0.55);
  backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border);
}

.topbar-left,
.topbar-right {
  display: flex;
  align-items: center;
  gap: 0.85rem;
}

.eyebrow {
  margin: 0;
  color: var(--text-muted);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

.topbar-left h2 {
  margin-top: 0.1rem;
  font-size: 1.45rem;
}

.icon-btn {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  display: grid;
  place-items: center;
  cursor: pointer;
  transition: all 0.2s ease;
}

.icon-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
  background: var(--primary-soft);
}

.icon-btn.muted {
  background: transparent;
}

.content-wrap {
  padding: 1.4rem 1.5rem 1.8rem;
}
</style>

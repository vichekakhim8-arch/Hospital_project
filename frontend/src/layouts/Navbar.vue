<template>
  <header class="top-navbar">
    <div class="navbar-brand-wrap">
      <div class="brand-icon">
        <i class="bi bi-heart-pulse-fill"></i>
      </div>
      <div class="brand-text">
        <span>Smart<span>Hospital</span></span>
      </div>
    </div>

    <div class="navbar-spacer"></div>

    <form class="navbar-search" role="search" @submit.prevent="handleSearch">
      <i class="bi bi-search"></i>
      <input v-model="searchQuery" type="search" placeholder="Search patients, appointments..." aria-label="Search" />
    </form>

    <div class="navbar-actions">
      <button type="button" class="icon-btn" @click="handleNotifications" aria-label="Notifications">
        <i class="bi bi-bell"></i>
        <span v-if="notificationCount > 0" class="badge-dot"></span>
        <span v-if="notificationCount > 0" class="badge-count">{{ notificationCount }}</span>
      </button>

      <button type="button" class="icon-btn" @click="handleMessages" aria-label="Messages">
        <i class="bi bi-envelope"></i>
        <span v-if="messageCount > 0" class="badge-dot"></span>
        <span v-if="messageCount > 0" class="badge-count">{{ messageCount }}</span>
      </button>

      <div class="user-dropdown" :class="{ open: isUserMenuOpen }">
        <button class="user-trigger" type="button" @click="toggleDropdown" aria-label="Open user menu">
          <img :src="user.avatar" :alt="user.name" class="user-avatar" />
          <div class="trigger-info">
            <div class="trigger-name">{{ user.name }}</div>
            <div class="trigger-role">{{ user.role }}</div>
          </div>
          <i class="bi bi-chevron-down trigger-caret"></i>
        </button>

        <div class="dropdown-panel">
          <div class="dropdown-head">
            <img :src="user.avatar" :alt="user.name" class="user-avatar small" />
            <div>
              <div class="trigger-name">{{ user.name }}</div>
              <div class="trigger-role">{{ user.role }}</div>
            </div>
          </div>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item" type="button" @click="goToProfile">
            <i class="bi bi-person"></i>
            Profile
          </button>
          <button class="dropdown-item" type="button" @click="goToSettings">
            <i class="bi bi-gear"></i>
            Settings
          </button>
          <div class="dropdown-divider"></div>
          <button class="dropdown-item danger" type="button" @click="logout">
            <i class="bi bi-box-arrow-right"></i>
            Logout
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
import { reactive, ref, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const searchQuery = ref('')
const isUserMenuOpen = ref(false)
const notificationCount = ref(3)
const messageCount = ref(5)

const user = reactive({
  name: 'Dr. John Doe',
  role: 'Cardiologist',
  avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=2a7de1&color=fff&size=80',
})

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    console.log('Search:', searchQuery.value)
  }
}

const toggleDropdown = () => {
  isUserMenuOpen.value = !isUserMenuOpen.value
}

const goToProfile = () => {
  isUserMenuOpen.value = false
  router.push('/admin/profile')
}

const goToSettings = () => {
  isUserMenuOpen.value = false
  router.push('/admin/settings')
}

const logout = () => {
  isUserMenuOpen.value = false
  router.push('/login')
}

const handleNotifications = () => {
  notificationCount.value = 0
  router.push('/admin/notifications')
}

const handleMessages = () => {
  messageCount.value = 0
}

const onDocumentClick = (event) => {
  if (!event.target.closest('.user-dropdown')) {
    isUserMenuOpen.value = false
  }
}

onMounted(() => document.addEventListener('click', onDocumentClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick))
</script>

<style scoped>
@import url('https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css');

:root {
  --primary: #2a7de1;
  --primary-dark: #1a5fb4;
  --gray-50: #f8fafc;
  --gray-100: #f1f4f9;
  --gray-200: #e2e8f0;
  --gray-300: #cbd5e1;
  --gray-400: #94a3b8;
  --gray-500: #64748b;
  --gray-600: #475569;
  --gray-800: #1e293b;
  --shadow-sm: 0 2px 12px rgba(15, 23, 42, 0.05);
}

.top-navbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  gap: 0.8rem;
  height: var(--navbar-h, 68px);
  padding: 0 1rem 0 1.25rem;
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border, #e2e8f0);
  box-shadow: var(--shadow-sm);
}

.navbar-brand-wrap {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.brand-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(145deg, #2a7de1, #1a5fb4);
  color: white;
  font-size: 1.15rem;
}

.brand-text {
  font-size: 1.1rem;
  font-weight: 800;
  color: var(--gray-800);
  letter-spacing: -0.02em;
}

.brand-text span span {
  color: var(--primary);
}

.navbar-spacer {
  flex: 1;
}

.navbar-search {
  position: relative;
  display: flex;
  align-items: center;
  width: min(420px, 100%);
}

.navbar-search i {
  position: absolute;
  left: 14px;
  color: var(--gray-400);
  font-size: 0.9rem;
}

.navbar-search input {
  width: 100%;
  height: 44px;
  border-radius: 50px;
  border: 1.5px solid var(--gray-200);
  background: var(--gray-50);
  padding: 0 1rem 0 2.5rem;
  color: var(--gray-800);
  outline: none;
  transition: all 0.2s ease;
}

.navbar-search input:focus {
  border-color: var(--primary);
  background: white;
  box-shadow: 0 0 0 4px rgba(42, 125, 225, 0.08);
}

.navbar-actions {
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.icon-btn {
  position: relative;
  width: 42px;
  height: 42px;
  border: none;
  background: transparent;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--gray-600);
  cursor: pointer;
  transition: all 0.2s ease;
}

.icon-btn:hover {
  background: var(--gray-100);
  color: var(--primary);
}

.badge-dot {
  position: absolute;
  top: 8px;
  right: 9px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
  border: 2px solid white;
}

.badge-count {
  position: absolute;
  top: 2px;
  right: 2px;
  min-width: 18px;
  height: 18px;
  padding: 0 0.3rem;
  border-radius: 999px;
  background: #ef4444;
  color: #fff;
  font-size: 0.62rem;
  line-height: 18px;
  text-align: center;
  font-weight: 700;
}

.user-dropdown {
  position: relative;
}

.user-trigger {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  border: none;
  background: transparent;
  padding: 0.35rem 0.5rem;
  border-radius: 999px;
  cursor: pointer;
  transition: background 0.2s ease;
}

.user-trigger:hover {
  background: var(--gray-100);
}

.user-avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid rgba(42, 125, 225, 0.12);
}

.user-avatar.small {
  width: 34px;
  height: 34px;
  border-width: 1px;
}

.trigger-info {
  text-align: left;
  line-height: 1.2;
}

.trigger-name {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--gray-800);
}

.trigger-role {
  font-size: 0.66rem;
  color: var(--gray-500);
}

.trigger-caret {
  color: var(--gray-500);
  font-size: 0.7rem;
}

.dropdown-panel {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  width: 220px;
  padding: 0.5rem 0;
  border: 1px solid var(--gray-200);
  background: white;
  border-radius: 14px;
  box-shadow: 0 16px 32px rgba(15, 23, 42, 0.12);
  opacity: 0;
  visibility: hidden;
  transform: translateY(-6px);
  transition: all 0.2s ease;
}

.user-dropdown.open .dropdown-panel {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
}

.dropdown-head {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.55rem 0.9rem 0.7rem;
}

.dropdown-divider {
  border-top: 1px solid var(--gray-200);
  margin: 0.35rem 0;
}

.dropdown-item {
  width: 100%;
  border: none;
  background: transparent;
  padding: 0.65rem 0.9rem;
  display: flex;
  align-items: center;
  gap: 0.6rem;
  color: var(--gray-600);
  text-align: left;
  font-weight: 600;
  cursor: pointer;
}

.dropdown-item:hover {
  background: var(--gray-100);
}

.dropdown-item.danger {
  color: #dc2626;
}

@media (max-width: 768px) {
  .trigger-info {
    display: none;
  }

  .navbar-search {
    width: 100%;
    max-width: none;
  }

  .top-navbar {
    padding: 0 0.75rem;
  }
}
</style>

  top: 50%;
  transform: translateY(-50%);
  height: 36px;
  width: 36px;
  border-radius: 50% !important;
  padding: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: var(--primary);
  color: #fff;
  transition: all var(--transition);
}

.search-btn:hover {
  background: var(--primary-dark);
  transform: translateY(-50%) scale(1.05);
}

.search-btn i {
  font-size: 1.1rem;
}

/* ── Icon Links ── */
.icon-link {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  color: var(--gray-500);
  transition: all var(--transition);
  position: relative;
}

.icon-link:hover {
  background: var(--gray-100);
  color: var(--primary);
}

.badge-dot {
  position: absolute;
  top: 6px;
  right: 6px;
  width: 10px;
  height: 10px;
  background: #ef4444;
  border-radius: 50%;
  border: 2px solid #fff;
}

.badge-count {
  position: absolute;
  top: -4px;
  right: -4px;
  background: #ef4444;
  color: #fff;
  font-size: 0.6rem;
  font-weight: 600;
  padding: 0.15rem 0.4rem;
  border-radius: 50px;
  border: 2px solid #fff;
  min-width: 20px;
  text-align: center;
  line-height: 1.2;
}

/* ── User Info & Avatar ── */
.user-avatar {
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid transparent;
  transition: border-color var(--transition);
  flex-shrink: 0;
}

.user-dropdown-toggle:hover .user-avatar {
  border-color: var(--primary);
}

.user-info {
  line-height: 1.2;
}

.user-name {
  font-weight: 600;
  font-size: 0.9rem;
  color: var(--gray-800);
}

.user-role {
  font-size: 0.7rem;
  color: var(--gray-500);
  font-weight: 400;
}

.dropdown-toggle::after {
  margin-left: 0.4rem;
  font-size: 0.6rem;
  color: var(--gray-400);
}

/* ── Custom Dropdown ── */
.dropdown {
  position: relative;
}

.dropdown-menu-custom {
  position: absolute;
  right: 0;
  top: calc(100% + 8px);
  min-width: 200px;
  background: #ffffff;
  border-radius: var(--radius);
  box-shadow: 0 12px 48px rgba(0, 0, 0, 0.08), 0 2px 8px rgba(0, 0, 0, 0.03);
  border: 1px solid var(--gray-200);
  padding: 0.5rem 0;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-8px) scale(0.98);
  transition: all 0.2s ease;
  z-index: 1050;
  backdrop-filter: blur(8px);
}

.dropdown-menu-custom.show {
  opacity: 1;
  visibility: visible;
  transform: translateY(0) scale(1);
}

.dropdown-item {
  padding: 0.5rem 1.25rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--gray-700);
  text-decoration: none;
  transition: background 0.15s ease, color 0.15s ease;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 500;
}

.dropdown-item:hover {
  background: var(--gray-50);
  color: var(--primary);
}

.dropdown-item i {
  font-size: 1rem;
  width: 20px;
  text-align: center;
  color: var(--gray-400);
  transition: color 0.15s ease;
}

.dropdown-item:hover i {
  color: var(--primary);
}

.dropdown-item.text-danger:hover {
  color: #dc2626 !important;
  background: #fef2f2;
}

.dropdown-item.text-danger:hover i {
  color: #dc2626 !important;
}

.dropdown-divider {
  margin: 0.3rem 0;
  border-top: 1px solid var(--gray-200);
}

/* ── Mobile Adjustments ── */
@media (max-width: 991.98px) {
  .navbar-nav {
    padding-top: 0.5rem;
  }

  .nav-item {
    width: 100%;
  }

  .search-input {
    width: 100% !important;
  }

  .search-btn {
    right: 6px;
  }

  .icon-link {
    width: 100%;
    justify-content: flex-start;
    border-radius: var(--radius);
    padding: 0.5rem 1rem;
    height: auto;
    gap: 0.75rem;
  }

  .icon-link .badge-count {
    position: relative;
    top: auto;
    right: auto;
    margin-left: auto;
    border: none;
  }

  .icon-link .badge-dot {
    display: none;
  }

  .user-dropdown-toggle {
    padding: 0.5rem 1rem;
    width: 100%;
  }

  .dropdown-menu-custom {
    position: static;
    box-shadow: none;
    border: none;
    padding-left: 1.5rem;
    background: transparent;
    transform: none;
    opacity: 1;
    visibility: visible;
    display: none;
    transition: none;
  }

  .dropdown-menu-custom.show {
    display: block;
  }

  .dropdown-item {
    padding: 0.5rem 0;
  }

  .dropdown-divider {
    margin: 0.3rem 0 0.3rem 1.5rem;
  }

  .navbar-toggler {
    padding: 0.25rem 0.5rem;
  }

  .navbar-toggler:focus {
    box-shadow: none;
  }

  .user-info {
    display: block !important;
  }
}

@media (max-width: 575.98px) {
  .brand-name {
    font-size: 1.1rem;
  }

  .brand-icon {
    width: 32px;
    height: 32px;
    font-size: 1rem;
  }

  .search-input {
    height: 40px;
    font-size: 0.85rem;
  }

  .search-btn {
    height: 32px;
    width: 32px;
  }

  .search-btn i {
    font-size: 0.9rem;
  }
}

/* ── Dark Mode Support ── */
@media (prefers-color-scheme: dark) {
  .navbar {
    background: rgba(30, 41, 59, 0.9) !important;
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
    border-bottom: 1px solid var(--gray-700);
  }

  .brand-name {
    color: #f1f5f9;
  }

  .search-input {
    background: #1e293b;
    border-color: #334155;
    color: #e2e8f0;
  }

  .search-input:focus {
    background: #1e293b;
    border-color: var(--primary);
  }

  .icon-link {
    color: #94a3b8;
  }

  .icon-link:hover {
    background: #334155;
    color: #ffffff;
  }

  .badge-dot {
    border-color: #1e293b;
  }

  .badge-count {
    border-color: #1e293b;
  }

  .user-name {
    color: #f1f5f9;
  }

  .user-role {
    color: #94a3b8;
  }

  .dropdown-menu-custom {
    background: #1e293b;
    border-color: #334155;
  }

  .dropdown-item {
    color: #e2e8f0;
  }

  .dropdown-item:hover {
    background: #334155;
    color: #60a5fa;
  }

  .dropdown-divider {
    border-color: #334155;
  }

  .dropdown-item.text-danger:hover {
    color: #f87171 !important;
    background: #451a1a;
  }

  .dropdown-item i {
    color: #94a3b8;
  }

  .dropdown-item:hover i {
    color: #60a5fa;
  }

  .dropdown-item.text-danger:hover i {
    color: #f87171 !important;
  }
}
</style>
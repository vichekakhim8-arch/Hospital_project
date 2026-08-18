<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isCollapsed, 'mobile-open': isMobileOpen }">

    <!-- ═══════════ SIDEBAR ═══════════ -->
    <aside class="shell-sidebar">
      <!-- Brand -->
      <div class="shell-brand">
        <div class="brand-icon">
          <i class="bi bi-heart-pulse-fill"></i>
        </div>
        <div class="brand-text">
          <div class="brand-name">Smart<span>Hospital</span></div>
          <div class="brand-sub">Management System</div>
        </div>
        <button class="collapse-btn" type="button" @click="toggleCollapse" :aria-label="isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'">
          <i class="bi" :class="isCollapsed ? 'bi-chevron-right' : 'bi-chevron-left'"></i>
        </button>
      </div>

      <!-- Search -->
      <div class="shell-search">
        <i class="bi bi-search search-icon"></i>
        <input
          class="search-input"
          type="search"
          placeholder="Search patients, doctors..."
          v-model="searchQuery"
          @keyup.enter="handleSearch"
          aria-label="Search"
        />
      </div>

      <!-- Navigation -->
      <nav class="shell-nav">
        <template v-for="group in navGroups" :key="group.label">
          <div class="nav-label">{{ group.label }}</div>
          <ul class="nav-list">
            <li class="nav-item" v-for="item in group.items" :key="item.label">
              <a
                class="nav-link"
                :class="{ active: isActive(item) }"
                href="#"
                @click.prevent="go(item)"
              >
                <i :class="item.icon"></i>
                <span class="nav-text">{{ item.label }}</span>
                <span v-if="item.badge" class="badge-nav">{{ item.badge }}</span>
              </a>
            </li>
          </ul>
        </template>
      </nav>

      <!-- Footer / User -->
      <div class="shell-footer">
        <div class="user-card" @click="goToProfile">
          <div class="user-avatar">
            <img v-if="user.avatar" :src="user.avatar" :alt="user.name" />
            <i v-else class="bi bi-person-fill"></i>
          </div>
          <div class="user-info">
            <div class="user-name">{{ user.name }}</div>
            <div class="user-role">{{ user.role }}</div>
          </div>
        </div>
        <button class="logout-btn" type="button" @click="handleLogout" aria-label="Logout">
          <i class="bi bi-box-arrow-right"></i>
          <span class="logout-text">Logout</span>
        </button>
      </div>
    </aside>

    <!-- Mobile overlay -->
    <div class="shell-overlay" @click="isMobileOpen = false"></div>

    <!-- ═══════════ MAIN ═══════════ -->
    <div class="shell-main">
      <!-- Top Navbar -->
      <header class="shell-navbar">
        <button
          class="menu-toggle"
          @click="toggleMobile"
          aria-label="Toggle menu"
        >
          <i class="bi bi-list"></i>
        </button>

        <div class="navbar-brand-mobile">
          <i class="bi bi-heart-pulse-fill"></i>
          <span>Smart<span>Hospital</span></span>
        </div>

        <div class="navbar-spacer"></div>

        <!-- Quick search (desktop) -->
        <form class="navbar-search" role="search" @submit.prevent="handleSearch">
          <i class="bi bi-search"></i>
          <input
            type="search"
            placeholder="Quick search..."
            v-model="searchQuery"
            aria-label="Search"
          />
        </form>

        <!-- Actions -->
        <div class="navbar-actions">
          <button class="icon-btn" type="button" @click="handleNotifications" aria-label="Notifications">
            <i class="bi bi-bell"></i>
            <span v-if="notificationCount" class="badge-dot"></span>
            <span v-if="notificationCount" class="badge-count">{{ notificationCount }}</span>
          </button>

          <button class="icon-btn" type="button" @click="handleMessages" aria-label="Messages">
            <i class="bi bi-envelope"></i>
            <span v-if="messageCount" class="badge-dot"></span>
            <span v-if="messageCount" class="badge-count">{{ messageCount }}</span>
          </button>

          <div class="user-dropdown" :class="{ open: isUserMenuOpen }">
            <button class="user-trigger" type="button" @click="toggleUserMenu" aria-label="Account menu">
              <img v-if="user.avatar" :src="user.avatar" :alt="user.name" class="user-avatar-sm" />
              <div v-else class="user-avatar-sm placeholder"><i class="bi bi-person-fill"></i></div>
              <div class="trigger-info">
                <div class="trigger-name">{{ user.name }}</div>
                <div class="trigger-role">{{ user.role }}</div>
              </div>
              <i class="bi bi-chevron-down trigger-caret"></i>
            </button>

            <div class="dropdown-panel">
              <div class="dropdown-head">
                <div class="user-avatar-sm">
                  <img v-if="user.avatar" :src="user.avatar" :alt="user.name" />
                  <i v-else class="bi bi-person-fill"></i>
                </div>
                <div>
                  <div class="trigger-name">{{ user.name }}</div>
                  <div class="trigger-role">{{ user.role }}</div>
                </div>
              </div>
              <div class="dropdown-divider"></div>
              <a class="dropdown-item" href="#" @click.prevent="goToProfile">
                <i class="bi bi-person"></i> My Profile
              </a>
              <a class="dropdown-item" href="#" @click.prevent="goToSettings">
                <i class="bi bi-gear"></i> Settings
              </a>
              <div class="dropdown-divider"></div>
              <a class="dropdown-item text-danger" href="#" @click.prevent="handleLogout">
                <i class="bi bi-box-arrow-right"></i> Logout
              </a>
            </div>
          </div>
        </div>
      </header>

      <!-- Page content -->
      <main class="shell-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

// ── State ──
const isCollapsed = ref(false)
const isMobileOpen = ref(false)
const isUserMenuOpen = ref(false)
const searchQuery = ref('')

const notificationCount = ref(3)
const messageCount = ref(5)

const user = reactive({
  name: 'Dr. John Doe',
  role: 'Administrator',
  avatar: 'https://ui-avatars.com/api/?name=John+Doe&background=2a7de1&color=fff&size=80',
})

// ── Navigation map (sections: Main, Clinical, Management, Admin) ──
const navGroups = [
  {
    label: 'Main',
    items: [
      { label: 'Dashboard', icon: 'bi bi-house-fill', path: '/admin/dashboard' },
      { label: 'Patients', icon: 'bi bi-people-fill', path: '/admin/patients' },
      { label: 'Doctors', icon: 'bi bi-person-badge', path: '/admin/doctors' },
      { label: 'Departments', icon: 'bi bi-building', path: '/admin/departments' },
    ],
  },
  {
    label: 'Clinical',
    items: [
      { label: 'Appointments', icon: 'bi bi-calendar-event', path: '/admin/appointments' },
      { label: 'Medical Records', icon: 'bi bi-file-medical', path: '/admin/records' },
      { label: 'Pharmacy', icon: 'bi bi-capsule', path: '/pharmacy/dashboard' },
      { label: 'Laboratory', icon: 'bi bi-flask', path: '/admin/laboratory' },
    ],
  },
  {
    label: 'Management',
    items: [
      { label: 'Queue', icon: 'bi bi-clock-history', path: '/admin/queue' },
      { label: 'Billing', icon: 'bi bi-receipt', path: '/admin/billing' },
      { label: 'Reports', icon: 'bi bi-graph-up-arrow', path: '/admin/reports' },
      { label: 'Notifications', icon: 'bi bi-bell', path: '/admin/notifications', badge: '3' },
    ],
  },
  {
    label: 'Admin',
    items: [
      { label: 'Users', icon: 'bi bi-people', path: '/admin/users' },
      { label: 'Roles', icon: 'bi bi-shield-check', path: '/admin/roles' },
      { label: 'Permissions', icon: 'bi bi-key', path: '/admin/permissions' },
      { label: 'Settings', icon: 'bi bi-gear', path: '/admin/settings' },
    ],
  },
  {
    label: 'Pharmacy',
    items: [
      { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/pharmacy/dashboard' },
      { label: 'POS', icon: 'bi bi-cash-register', path: '/pharmacy/pos' },
      { label: 'Medicines', icon: 'bi bi-capsule', path: '/pharmacy/medicines' },
      { label: 'Categories', icon: 'bi bi-tags', path: '/pharmacy/categories' },
      { label: 'Suppliers', icon: 'bi bi-truck', path: '/pharmacy/suppliers' },
      { label: 'Prescriptions', icon: 'bi bi-prescription2', path: '/pharmacy/prescriptions' },
      { label: 'Sales', icon: 'bi bi-receipt', path: '/pharmacy/sales' },
      { label: 'Stock', icon: 'bi bi-box-seam', path: '/pharmacy/stock' },
      { label: 'Reports', icon: 'bi bi-graph-up-arrow', path: '/pharmacy/reports' },
    ],
  },
  {
    label: 'Reception',
    items: [
      { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/receptionist/dashboard' },
      { label: 'Appointments', icon: 'bi bi-calendar-check', path: '/receptionist/appointments' },
      { label: 'Patient Registration', icon: 'bi bi-person-plus', path: '/receptionist/patient-registration' },
      { label: 'Queue', icon: 'bi bi-ticket-detailed', path: '/receptionist/queue' },
    ],
  },
]

const isActive = (item) => route.path === item.path || route.path.startsWith(item.path + '/')

const go = (item) => {
  if (item.path) router.push(item.path)
  isMobileOpen.value = false
}

// ── Handlers ──
const toggleCollapse = () => { isCollapsed.value = !isCollapsed.value }
const toggleMobile = () => { isMobileOpen.value = !isMobileOpen.value }
const toggleUserMenu = () => { isUserMenuOpen.value = !isUserMenuOpen.value }

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    console.log('Search:', searchQuery.value)
  }
}

const goToProfile = () => { isUserMenuOpen.value = false; router.push('/admin/profile') }
const goToSettings = () => { isUserMenuOpen.value = false; router.push('/admin/settings') }

const handleNotifications = () => { notificationCount.value = 0; router.push('/admin/notifications') }
const handleMessages = () => { messageCount.value = 0 }

const handleLogout = () => {
  isUserMenuOpen.value = false
  router.push('/login')
}

// Close dropdowns on outside click
const onDocClick = (e) => {
  if (!e.target.closest('.user-dropdown')) isUserMenuOpen.value = false
}
onMounted(() => document.addEventListener('click', onDocClick))
onBeforeUnmount(() => document.removeEventListener('click', onDocClick))
</script>

<style scoped>
/* Token values are now provided globally by theme.css */

.app-shell {
  display: flex;
  min-height: 100vh;
  background: var(--bg);
  font-family: var(--font);
}

/* ════════ SIDEBAR ════════ */
.shell-sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  width: var(--sidebar-w);
  background: var(--surface);
  border-right: 1px solid var(--border);
  display: flex;
  flex-direction: column;
  padding: 0.75rem;
  overflow-y: auto;
  overflow-x: hidden;
  box-shadow: var(--shadow);
  transition: width var(--transition), transform var(--transition);
  flex-shrink: 0;
  z-index: 1040;
}

.shell-brand {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.5rem 0.5rem 0.9rem;
  border-bottom: 1px solid var(--border);
  margin-bottom: 0.75rem;
  flex-shrink: 0;
}
.brand-icon {
  width: 44px; height: 44px; min-width: 44px;
  background: var(--primary-gradient);
  border-radius: var(--radius);
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.4rem;
  box-shadow: 0 6px 20px rgba(42, 125, 225, 0.25);
}
.brand-text { flex: 1; overflow: hidden; white-space: nowrap; transition: opacity var(--transition); }
.brand-name { font-weight: 800; font-size: 1.15rem; letter-spacing: -0.02em; color: var(--text-strong); line-height: 1.2; }
.brand-name span { color: var(--primary); }
.brand-sub { font-size: 0.68rem; font-weight: 400; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.4px; }

.collapse-btn {
  width: 30px; height: 30px; min-width: 30px;
  border: none; background: var(--gray-100); border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  color: var(--text-muted); font-size: 0.95rem; cursor: pointer;
  transition: all var(--transition); padding: 0;
}
.collapse-btn:hover { background: var(--gray-200); color: var(--text-strong); }

/* Search */
.shell-search {
  position: relative;
  margin-bottom: 0.75rem;
  flex-shrink: 0;
}
.shell-search .search-icon {
  position: absolute; left: 12px; top: 50%; transform: translateY(-50%);
  color: var(--gray-400); font-size: 0.9rem;
}
.shell-search .search-input {
  width: 100%; height: 40px;
  border-radius: 10px; border: 1.5px solid var(--border);
  background: var(--gray-50); font-size: 0.85rem;
  padding: 0 0.75rem 0 2.2rem; color: var(--text-strong);
  transition: all var(--transition);
}
.shell-search .search-input:focus {
  outline: none; border-color: var(--primary);
  background: var(--surface); box-shadow: 0 0 0 4px var(--primary-soft);
}

/* Nav */
.shell-nav { flex: 1; overflow-y: auto; padding: 0 0.1rem; }

.nav-label {
  font-size: 0.65rem; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.8px; color: var(--text-muted);
  padding: 0.75rem 0.75rem 0.4rem; white-space: nowrap;
}
.nav-list { list-style: none; padding: 0; margin: 0 0 0.4rem; }
.nav-item .nav-link {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.62rem 0.75rem; border-radius: var(--radius);
  color: var(--text-muted); text-decoration: none;
  font-size: 0.875rem; font-weight: 500; cursor: pointer;
  white-space: nowrap; position: relative; border: none; background: transparent;
  width: 100%; text-align: left; transition: all var(--transition);
}
.nav-item .nav-link i { font-size: 1.2rem; min-width: 24px; text-align: center; flex-shrink: 0; transition: all var(--transition); }
.nav-item .nav-link:hover { background: var(--hover-bg); color: var(--text-strong); }
.nav-item .nav-link:hover i { color: var(--primary); }
.nav-item .nav-link.active { background: var(--active-bg); color: var(--active-color); font-weight: 600; }
.nav-item .nav-link.active i { color: var(--active-color); }
.nav-item .nav-link.active::before {
  content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 24px; background: var(--primary); border-radius: 0 4px 4px 0;
}
.badge-nav {
  margin-left: auto; background: var(--primary); color: #fff;
  font-size: 0.65rem; font-weight: 600; padding: 0.1rem 0.5rem;
  border-radius: 50px; transition: all var(--transition);
}

/* Footer */
.shell-footer {
  border-top: 1px solid var(--border);
  padding: 0.75rem 0.5rem 0.25rem; flex-shrink: 0;
  display: flex; flex-direction: column; gap: 0.4rem;
}
.user-card {
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0.5rem; border-radius: var(--radius); cursor: pointer; transition: background var(--transition);
}
.user-card:hover { background: var(--hover-bg); }
.user-avatar {
  width: 40px; height: 40px; min-width: 40px; border-radius: 50%;
  background: var(--primary-gradient); display: flex; align-items: center;
  justify-content: center; color: #fff; overflow: hidden;
  box-shadow: 0 4px 12px rgba(42, 125, 225, 0.2); flex-shrink: 0;
}
.user-avatar img { width: 100%; height: 100%; object-fit: cover; }
.user-info { flex: 1; overflow: hidden; min-width: 0; }
.user-name { font-weight: 600; font-size: 0.875rem; color: var(--text-strong); white-space: nowrap; }
.user-role { font-size: 0.7rem; color: var(--text-muted); white-space: nowrap; }

.logout-btn {
  display: flex; align-items: center; gap: 0.5rem; justify-content: center;
  padding: 0.55rem; border-radius: var(--radius); border: none;
  background: transparent; color: var(--text-muted); font-size: 0.8rem; font-weight: 500;
  cursor: pointer; transition: all var(--transition); white-space: nowrap;
}
.logout-btn:hover { background: var(--danger-soft); color: var(--danger); }
.logout-btn i { font-size: 1.1rem; transition: color var(--transition); }
.logout-btn:hover i { color: var(--danger); }

/* ════════ MAIN ════════ */
.shell-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }

.shell-navbar {
  position: sticky; top: 0; z-index: 1030;
  height: var(--navbar-h); flex-shrink: 0;
  background: color-mix(in srgb, var(--surface) 88%, transparent);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow-xs);
  display: flex; align-items: center; gap: 0.75rem;
  padding: 0 1rem 0 1.25rem;
}

.menu-toggle {
  display: none; width: 42px; height: 42px; border: none;
  background: transparent; border-radius: 10px; color: var(--text);
  font-size: 1.4rem; cursor: pointer; align-items: center; justify-content: center;
  transition: all var(--transition);
}
.menu-toggle:hover { background: var(--gray-100); color: var(--primary); }

.navbar-brand-mobile { display: none; align-items: center; gap: 0.5rem; font-weight: 800; color: var(--text-strong); }
.navbar-brand-mobile i { color: var(--primary); font-size: 1.3rem; }
.navbar-brand-mobile span span { color: var(--primary); }

.navbar-spacer { flex: 1; }

.navbar-search {
  position: relative; display: flex; align-items: center;
  max-width: 360px; width: 100%;
}
.navbar-search i {
  position: absolute; left: 14px; color: var(--gray-400); font-size: 0.95rem;
}
.navbar-search input {
  width: 100%; height: 44px; border-radius: 50px;
  border: 1.5px solid var(--border); background: var(--gray-50);
  font-size: 0.9rem; padding: 0 1rem 0 2.4rem; color: var(--text-strong);
  transition: all var(--transition); box-shadow: none;
}
.navbar-search input:focus {
  outline: none; border-color: var(--primary); background: var(--surface);
  box-shadow: 0 0 0 4px var(--primary-soft);
}

.navbar-actions { display: flex; align-items: center; gap: 0.25rem; }

.icon-btn {
  position: relative; width: 44px; height: 44px;
  display: flex; align-items: center; justify-content: center;
  border-radius: 50%; border: none; background: transparent;
  color: var(--text-muted); font-size: 1.15rem; cursor: pointer; transition: all var(--transition);
}
.icon-btn:hover { background: var(--gray-100); color: var(--primary); }
.badge-dot {
  position: absolute; top: 8px; right: 9px; width: 9px; height: 9px;
  background: var(--danger); border-radius: 50%; border: 2px solid var(--surface);
}
.badge-count {
  position: absolute; top: 2px; right: 2px; background: var(--danger); color: #fff;
  font-size: 0.58rem; font-weight: 600; padding: 0.1rem 0.35rem;
  border-radius: 50px; border: 2px solid var(--surface); min-width: 18px; text-align: center; line-height: 1.2;
}

/* User dropdown */
.user-dropdown { position: relative; }
.user-trigger {
  display: flex; align-items: center; gap: 0.6rem;
  padding: 0.35rem 0.6rem; border-radius: 50px; border: none;
  background: transparent; cursor: pointer; transition: all var(--transition);
}
.user-trigger:hover { background: var(--gray-100); }
.user-avatar-sm {
  width: 38px; height: 38px; border-radius: 50%; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  background: var(--primary-gradient); color: #fff; flex-shrink: 0;
}
.user-avatar-sm img { width: 100%; height: 100%; object-fit: cover; }
.user-avatar-sm.placeholder i { font-size: 1.2rem; }
.trigger-info { line-height: 1.2; text-align: left; }
.trigger-name { font-weight: 600; font-size: 0.85rem; color: var(--text-strong); }
.trigger-role { font-size: 0.7rem; color: var(--text-muted); }
.trigger-caret { font-size: 0.7rem; color: var(--gray-400); transition: transform var(--transition); }
.user-dropdown.open .trigger-caret { transform: rotate(180deg); }

.dropdown-panel {
  position: absolute; right: 0; top: calc(100% + 10px);
  min-width: 240px; background: var(--surface); border-radius: var(--radius);
  box-shadow: var(--shadow-card);
  border: 1px solid var(--border); padding: 0.5rem 0;
  opacity: 0; visibility: hidden; transform: translateY(-8px) scale(0.98);
  transition: all 0.2s ease; z-index: 1050;
}
.user-dropdown.open .dropdown-panel { opacity: 1; visibility: visible; transform: translateY(0) scale(1); }
.dropdown-head { display: flex; align-items: center; gap: 0.6rem; padding: 0.5rem 1.1rem 0.6rem; }
.dropdown-divider { margin: 0.35rem 0; border-top: 1px solid var(--border); }
.dropdown-item {
  padding: 0.55rem 1.25rem; display: flex; align-items: center; gap: 0.6rem;
  color: var(--text); text-decoration: none; font-size: 0.9rem; font-weight: 500;
  transition: background 0.15s, color 0.15s; cursor: pointer;
}
.dropdown-item i { font-size: 1rem; width: 20px; text-align: center; color: var(--text-muted); transition: color 0.15s; }
.dropdown-item:hover { background: var(--surface-2); color: var(--primary); }
.dropdown-item:hover i { color: var(--primary); }
.dropdown-item.text-danger:hover { color: var(--danger); background: var(--danger-soft); }
.dropdown-item.text-danger:hover i { color: var(--danger); }

.shell-content { flex: 1; padding: 1.5rem; overflow-y: auto; }

.shell-overlay { display: none; }

/* ════════ COLLAPSED (desktop) ════════ */
.app-shell.sidebar-collapsed .shell-sidebar { width: var(--sidebar-w-collapsed); }
.app-shell.sidebar-collapsed .brand-text,
.app-shell.sidebar-collapsed .nav-text,
.app-shell.sidebar-collapsed .logout-text,
.app-shell.sidebar-collapsed .user-info { opacity: 0; width: 0; overflow: hidden; transform: translateX(-6px); }
.app-shell.sidebar-collapsed .shell-brand { justify-content: center; padding: 0.5rem 0 0.9rem; }
.app-shell.sidebar-collapsed .shell-search { display: none; }
.app-shell.sidebar-collapsed .nav-label { opacity: 0; height: 0; margin: 0; padding: 0; border: none; overflow: hidden; }
.app-shell.sidebar-collapsed .nav-item .nav-link { justify-content: center; padding: 0.7rem; gap: 0; }
.app-shell.sidebar-collapsed .nav-item .nav-link i { margin: 0; font-size: 1.3rem; }
.app-shell.sidebar-collapsed .badge-nav { display: none; }
.app-shell.sidebar-collapsed .shell-footer { align-items: center; }
.app-shell.sidebar-collapsed .user-card { justify-content: center; padding: 0.5rem 0; }
.app-shell.sidebar-collapsed .logout-btn { padding: 0.6rem; }
.app-shell.sidebar-collapsed .logout-btn i { margin: 0; }

/* ════════ RESPONSIVE (mobile drawer) ════════ */
@media (max-width: 991.98px) {
  .shell-sidebar {
    position: fixed; top: 0; left: 0; transform: translateX(-100%);
    box-shadow: 0 0 40px rgba(0, 0, 0, 0.12); border-right: none;
  }
  .app-shell.mobile-open .shell-sidebar { transform: translateX(0); }
  .app-shell.mobile-open .shell-overlay {
    display: block; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.4);
    z-index: 1035; backdrop-filter: blur(2px);
  }
  .menu-toggle { display: flex; }
  .navbar-brand-mobile { display: flex; }
  .navbar-search { display: none; }
  .trigger-info { display: none; }
  .shell-content { padding: 1rem; }
}

@media (max-width: 575.98px) {
  .shell-navbar { padding: 0 0.75rem; gap: 0.5rem; }
  .brand-name { font-size: 1.05rem; }
  .shell-content { padding: 0.75rem; }
}
</style>

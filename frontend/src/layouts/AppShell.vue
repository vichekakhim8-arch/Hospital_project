<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isCollapsed, 'mobile-open': isMobileOpen }">

    <!-- ═══════════ SIDEBAR ═══════════ -->
    <aside class="shell-sidebar" aria-label="Sidebar">
      <!-- Brand -->
      <div class="shell-brand">
        <div class="brand-icon" aria-hidden="true">
          <i class="bi bi-heart-pulse-fill"></i>
        </div>
        <div class="brand-text">
          <div class="brand-name">Smart<span>Hospital</span></div>
          <div class="brand-sub">Management System</div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="shell-nav" aria-label="Main navigation">
        <template v-for="group in navGroups" :key="group.label">
          <div v-if="group.items.length" class="nav-label">{{ group.label }}</div>
          <ul class="nav-list" v-if="group.items.length">
            <li class="nav-item" v-for="item in group.items" :key="item.label">
              <a
                class="nav-link"
                :class="{ active: isActive(item) }"
                href="#"
                @click.prevent="go(item)"
                :aria-current="isActive(item) ? 'page' : null"
              >
                <i :class="item.icon" aria-hidden="true"></i>
                <span class="nav-text">{{ item.label }}</span>
                <span v-if="item.badge" class="badge-nav">{{ item.badge }}</span>
              </a>
            </li>
          </ul>
        </template>
      </nav>

      <!-- Footer / User -->
      <div class="shell-footer">
        <div class="user-card" @click="goToProfile" role="button" tabindex="0" @keydown.enter="goToProfile">
          <div class="user-avatar">{{ initials(user?.name) }}</div>
          <div class="user-info">
            <div class="user-name">{{ user?.name || 'User' }}</div>
            <div class="user-role">{{ user?.role || '—' }}</div>
          </div>
        </div>
        <button class="logout-btn" type="button" @click="handleLogout">
          <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
          <span class="logout-text">Logout</span>
        </button>
      </div>
    </aside>

    <!-- Mobile overlay -->
    <div class="shell-overlay" @click="isMobileOpen = false" aria-hidden="true"></div>

    <!-- ═══════════ MAIN ═══════════ -->
    <div class="shell-main">
      <!-- Top Navbar -->
      <header class="shell-navbar">
        <button class="menu-toggle" type="button" @click="toggleSidebar" :aria-label="menuToggleLabel" :title="menuToggleLabel">
          <i class="bi" :class="menuToggleIcon" aria-hidden="true"></i>
        </button>

        <div class="navbar-brand-mobile">
          <i class="bi bi-heart-pulse-fill" aria-hidden="true"></i>
          <span>Smart<span>Hospital</span></span>
        </div>

        <div class="navbar-spacer"></div>

        <!-- Global search (distinct from page-level search) -->
        <div class="global-search" :class="{ open: searchOpen }" @click="searchOpen = true">
          <form role="search" @submit.prevent="handleGlobalSearch">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input
              type="search"
              placeholder="Global search…"
              v-model="searchQuery"
              @focus="searchOpen = true"
              @keydown.escape="searchOpen = false"
              aria-label="Global search"
            />
            <kbd class="search-hint">↵</kbd>
          </form>
          <div v-if="searchOpen && searchQuery" class="global-results" role="listbox">
            <a
              v-for="r in searchResults"
              :key="r.path"
              class="global-result"
              href="#"
              @click.prevent="goSearchResult(r)"
              role="option"
            >
              <i :class="r.icon" aria-hidden="true"></i>
              <span class="global-result-label">{{ r.label }}</span>
              <span class="global-result-path">{{ r.path }}</span>
            </a>
            <div v-if="!searchResults.length" class="global-results-empty">
              No matches for “{{ searchQuery }}”
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="navbar-actions">
          <div class="nav-dropdown" :class="{ open: isNotificationsOpen }">
            <button class="icon-btn" type="button" @click="toggleNotifications" aria-label="Notifications">
              <i class="bi bi-bell" aria-hidden="true"></i>
              <span v-if="unreadCount" class="badge-count">{{ unreadCount }}</span>
            </button>
            <div class="nav-dropdown-panel notif-panel">
              <div class="nav-dropdown-head">
                <strong>Notifications</strong>
                <button type="button" class="text-btn" @click="markAllRead">Mark all read</button>
              </div>
              <div class="nav-dropdown-list">
                <button
                  v-for="n in notifications"
                  :key="n.id"
                  type="button"
                  class="nav-dropdown-item"
                  :class="{ unread: !n.read }"
                  @click="openNotification(n)"
                >
                  <span class="nd-dot" :class="{ read: n.read }" aria-hidden="true"></span>
                  <span class="nd-body">
                    <span class="nd-title">{{ n.title }}</span>
                    <span class="nd-time">{{ n.time }}</span>
                  </span>
                </button>
                <div v-if="!notifications.length" class="nav-dropdown-empty">No notifications</div>
              </div>
              <div class="nav-dropdown-foot">
                <a href="#" @click.prevent="goNotifications">View all notifications</a>
              </div>
            </div>
          </div>

          <div class="nav-dropdown" :class="{ open: isMessagesOpen }">
            <button class="icon-btn" type="button" @click="toggleMessages" aria-label="Messages">
              <i class="bi bi-envelope" aria-hidden="true"></i>
              <span v-if="messageCount" class="badge-count">{{ messageCount }}</span>
            </button>
            <div class="nav-dropdown-panel notif-panel">
              <div class="nav-dropdown-head"><strong>Messages</strong></div>
              <div class="nav-dropdown-list">
                <div v-for="m in messages" :key="m.id" class="nav-dropdown-item">
                  <span class="nd-avatar">{{ m.initials }}</span>
                  <span class="nd-body">
                    <span class="nd-title">{{ m.from }}</span>
                    <span class="nd-text">{{ m.preview }}</span>
                  </span>
                </div>
                <div v-if="!messages.length" class="nav-dropdown-empty">No messages</div>
              </div>
              <div class="nav-dropdown-foot"><span>Messages are read-only in this version</span></div>
            </div>
          </div>

          <div class="nav-dropdown user-dropdown" :class="{ open: isUserMenuOpen }">
            <button class="user-trigger" type="button" @click="toggleUserMenu" aria-label="Account menu">
              <div class="user-avatar-sm">{{ initials(user?.name) }}</div>
              <div class="trigger-info">
                <div class="trigger-name">{{ user?.name || 'User' }}</div>
                <div class="trigger-role">{{ user?.role || '—' }}</div>
              </div>
              <i class="bi bi-chevron-down trigger-caret" aria-hidden="true"></i>
            </button>

            <div class="nav-dropdown-panel">
              <div class="dropdown-head">
                <div class="user-avatar-sm">{{ initials(user?.name) }}</div>
                <div>
                  <div class="trigger-name">{{ user?.name || 'User' }}</div>
                  <div class="trigger-role">{{ user?.role || '—' }}</div>
                </div>
              </div>
              <div class="dropdown-divider"></div>
              <a class="nav-dropdown-item" href="#" @click.prevent="goToProfile">
                <i class="bi bi-person" aria-hidden="true"></i> My Profile
              </a>
              <a class="nav-dropdown-item" href="#" @click.prevent="goToSettings">
                <i class="bi bi-gear" aria-hidden="true"></i> Settings
              </a>
              <div class="dropdown-divider"></div>
              <a class="nav-dropdown-item text-danger" href="#" @click.prevent="handleLogout">
                <i class="bi bi-box-arrow-right" aria-hidden="true"></i> Logout
              </a>
            </div>
          </div>
        </div>
      </header>

      <!-- Page content -->
      <main class="shell-content" id="main-content">
        <router-view />
      </main>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuthStore, normalizeRole } from '../stores/authStore'
import { useNotificationStore } from '../stores/notificationStore'
import { formatDateTime } from '../utils/formatters'

const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const notifStore = useNotificationStore()

// ── State ──
const isCollapsed = ref(false)
const isMobileOpen = ref(false)
const isUserMenuOpen = ref(false)
const isNotificationsOpen = ref(false)
const isMessagesOpen = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')

const messageCount = ref(2)
const messages = ref([
  { id: 1, from: 'Dr. Maria Garcia', preview: 'Lab results for patient #10241 are ready.', initials: 'MG' },
  { id: 2, from: 'Pharmacy Team', preview: 'Amoxicillin stock is running low (82 left).', initials: 'PT' },
])

const user = computed(() => auth.user || { name: 'User', role: '—' })
const notifications = computed(() =>
  notifStore.notifications.map((n) => ({
    id: n.id,
    title: n.title,
    time: formatDateTime(n.created_at),
    read: !!n.read_at,
  }))
)
const unreadCount = computed(() => notifStore.unreadCount)

// ── Navigation (role-aware) ──
const NAV = {
  'super-admin': [
    {
      label: 'Main',
      items: [
        { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/super-admin/dashboard' },
      ],
    },
    {
      label: 'Administration',
      items: [
        { label: 'Users', icon: 'bi bi-people', path: '/super-admin/users' },
        { label: 'Roles', icon: 'bi bi-shield-check', path: '/super-admin/roles' },
        { label: 'Permissions', icon: 'bi bi-key', path: '/super-admin/permissions' },
        { label: 'Audit Logs', icon: 'bi bi-journal-text', path: '/super-admin/audit-logs' },
        { label: 'Backup', icon: 'bi bi-database', path: '/super-admin/backup' },
      ],
    },
    {
      label: 'Settings & Reports',
      items: [
        { label: 'System Settings', icon: 'bi bi-sliders', path: '/super-admin/system-settings' },
        { label: 'Hospital Settings', icon: 'bi bi-hospital', path: '/super-admin/hospital-settings' },
        { label: 'Reports', icon: 'bi bi-graph-up-arrow', path: '/super-admin/reports' },
      ],
    },
  ],
  admin: [
    {
      label: 'Main',
      items: [
        { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/admin/dashboard' },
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
        { label: 'Laboratory', icon: 'bi bi-eyedropper', path: '/admin/laboratory' },
      ],
    },
    {
      label: 'Management',
      items: [
        { label: 'Queue', icon: 'bi bi-clock-history', path: '/admin/queue' },
        { label: 'Billing', icon: 'bi bi-receipt', path: '/admin/billing' },
        { label: 'Reports', icon: 'bi bi-graph-up-arrow', path: '/admin/reports' },
        { label: 'Notifications', icon: 'bi bi-bell', path: '/admin/notifications' },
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
  ],
  doctor: [
    {
      label: 'Main',
      items: [
        { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/doctor/dashboard' },
        { label: 'Appointments', icon: 'bi bi-calendar-event', path: '/doctor/appointments' },
        { label: 'Patients', icon: 'bi bi-people-fill', path: '/doctor/patients' },
      ],
    },
    {
      label: 'Clinical',
      items: [
        { label: 'Diagnosis', icon: 'bi bi-clipboard2-pulse', path: '/doctor/diagnosis' },
        { label: 'Medical Records', icon: 'bi bi-file-medical', path: '/doctor/records' },
        { label: 'Prescriptions', icon: 'bi bi-prescription2', path: '/doctor/prescriptions' },
      ],
    },
  ],
  nurse: [
    {
      label: 'Main',
      items: [
        { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/nurse/dashboard' },
        { label: 'Patients', icon: 'bi bi-people-fill', path: '/nurse/patients' },
        { label: 'Vital Signs', icon: 'bi bi-activity', path: '/nurse/vital-signs' },
      ],
    },
  ],
  pharmacy: [
    {
      label: 'Main',
      items: [
        { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/pharmacy/dashboard' },
        { label: 'POS', icon: 'bi bi-cash-register', path: '/pharmacy/pos' },
      ],
    },
    {
      label: 'Inventory',
      items: [
        { label: 'Medicines', icon: 'bi bi-capsule', path: '/pharmacy/medicines' },
        { label: 'Categories', icon: 'bi bi-tags', path: '/pharmacy/categories' },
        { label: 'Suppliers', icon: 'bi bi-truck', path: '/pharmacy/suppliers' },
        { label: 'Stock', icon: 'bi bi-box-seam', path: '/pharmacy/stock' },
      ],
    },
    {
      label: 'Operations',
      items: [
        { label: 'Prescriptions', icon: 'bi bi-prescription2', path: '/pharmacy/prescriptions' },
        { label: 'Sales', icon: 'bi bi-receipt', path: '/pharmacy/sales' },
        { label: 'Reports', icon: 'bi bi-graph-up-arrow', path: '/pharmacy/reports' },
      ],
    },
  ],
  receptionist: [
    {
      label: 'Main',
      items: [
        { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/receptionist/dashboard' },
        { label: 'Appointments', icon: 'bi bi-calendar-check', path: '/receptionist/appointments' },
        { label: 'Patient Registration', icon: 'bi bi-person-plus', path: '/receptionist/patient-registration' },
        { label: 'Queue', icon: 'bi bi-ticket-detailed', path: '/receptionist/queue' },
      ],
    },
  ],
  patient: [
    {
      label: 'Main',
      items: [
        { label: 'Dashboard', icon: 'bi bi-grid-1x2-fill', path: '/patient/dashboard' },
        { label: 'Appointments', icon: 'bi bi-calendar-event', path: '/patient/appointments' },
        { label: 'Book Appointment', icon: 'bi bi-calendar-plus', path: '/patient/book-appointment' },
        { label: 'Queue', icon: 'bi bi-clock-history', path: '/patient/queue' },
      ],
    },
    {
      label: 'Health',
      items: [
        { label: 'Prescriptions', icon: 'bi bi-prescription2', path: '/patient/prescriptions' },
        { label: 'Lab Results', icon: 'bi bi-flask', path: '/patient/lab-results' },
        { label: 'Medical History', icon: 'bi bi-file-medical', path: '/patient/history' },
      ],
    },
    {
      label: 'Account',
      items: [
        { label: 'Bills', icon: 'bi bi-receipt', path: '/patient/bills' },
        { label: 'Profile', icon: 'bi bi-person', path: '/patient/profile' },
      ],
    },
  ],
}

const navGroups = computed(() => {
  const role = normalizeRole(user.value?.role)
  const groups = NAV[role] || NAV.admin
  return groups.map((group) => ({
    ...group,
    items: group.items.map((item) =>
      item.path === '/admin/notifications' && unreadCount.value
        ? { ...item, badge: String(unreadCount.value) }
        : item
    ),
  }))
})

const isActive = (item) => {
  if (item.path === route.path) return true
  if (item.path.startsWith('/pharmacy') || item.path.startsWith('/receptionist')) {
    return route.path.startsWith(item.path + '/') || route.path === item.path
  }
  return route.path.startsWith(item.path + '/')
}

const go = (item) => {
  if (item.path) router.push(item.path)
  isMobileOpen.value = false
}

// ── Global search ──
const searchResults = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  if (!q) return []
  const flat = navGroups.value.flatMap((g) => g.items)
  return flat.filter((item) => item.label.toLowerCase().includes(q)).slice(0, 6)
})

const handleGlobalSearch = () => {
  if (searchResults.value.length) {
    goSearchResult(searchResults.value[0])
  }
}

const goSearchResult = (item) => {
  searchQuery.value = ''
  searchOpen.value = false
  router.push(item.path)
  isMobileOpen.value = false
}

// ── Handlers ──
const isMobileView = () => window.innerWidth <= 991.98
const toggleSidebar = () => {
  if (isMobileView()) {
    isMobileOpen.value = !isMobileOpen.value
  } else {
    isCollapsed.value = !isCollapsed.value
  }
}
const menuToggleIcon = computed(() => (isMobileOpen.value ? 'bi-x' : 'bi-list'))
const menuToggleLabel = computed(() =>
  isMobileOpen.value
    ? 'Close sidebar'
    : isMobileView() || isCollapsed.value
      ? 'Open sidebar'
      : 'Close sidebar'
)
const toggleUserMenu = () => {
  isUserMenuOpen.value = !isUserMenuOpen.value
  isNotificationsOpen.value = false
  isMessagesOpen.value = false
}
const toggleNotifications = () => {
  isNotificationsOpen.value = !isNotificationsOpen.value
  isUserMenuOpen.value = false
  isMessagesOpen.value = false
}
const toggleMessages = () => {
  isMessagesOpen.value = !isMessagesOpen.value
  isUserMenuOpen.value = false
  isNotificationsOpen.value = false
}

const markAllRead = async () => {
  await notifStore.markAllAsRead()
}
const openNotification = (n) => {
  if (!n.read) {
    notifStore.markAsRead(n.id)
  }
  isNotificationsOpen.value = false
  goNotifications()
}
const goNotifications = () => { isNotificationsOpen.value = false; router.push('/admin/notifications') }

const goToProfile = () => {
  isUserMenuOpen.value = false
  const role = normalizeRole(user.value?.role)
  const path = role === 'patient' ? '/patient/profile' : '/admin/profile'
  router.push(path)
}
const goToSettings = () => {
  isUserMenuOpen.value = false
  const role = normalizeRole(user.value?.role)
  const path = role === 'super-admin' ? '/super-admin/system-settings' : role === 'patient' ? '/patient/profile' : '/admin/settings'
  router.push(path)
}

const handleLogout = async () => {
  isUserMenuOpen.value = false
  await auth.logout()
  router.push('/login')
}

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || 'U'

// Close dropdowns on outside click / Escape
const onDocClick = (e) => {
  if (!e.target.closest('.nav-dropdown')) {
    isUserMenuOpen.value = false
    isNotificationsOpen.value = false
    isMessagesOpen.value = false
  }
  if (!e.target.closest('.global-search')) {
    searchOpen.value = false
  }
}
const onKeydown = (e) => {
  if (e.key === 'Escape') {
    isUserMenuOpen.value = false
    isNotificationsOpen.value = false
    isMessagesOpen.value = false
    searchOpen.value = false
  }
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
  notifStore.fetchNotifications({ per_page: 8 }).catch(() => {})
})
onBeforeUnmount(() => {
  document.removeEventListener('click', onDocClick)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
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
  padding: 0.6rem;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: var(--gray-300) transparent;
  box-shadow: var(--shadow-xs);
  transition: width var(--transition), transform var(--transition);
  flex-shrink: 0;
  z-index: 1040;
}
.shell-sidebar::-webkit-scrollbar { width: 5px; }
.shell-sidebar::-webkit-scrollbar-thumb { background: transparent; }
.shell-sidebar:hover::-webkit-scrollbar-thumb { background: var(--gray-300); }

.shell-brand {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.4rem 0.4rem 0.7rem;
  border-bottom: 1px solid var(--border);
  margin-bottom: 0.6rem;
  flex-shrink: 0;
}
.brand-icon {
  width: 38px; height: 38px; min-width: 38px;
  background: var(--primary-gradient);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.15rem;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.28);
}
.brand-text { flex: 1; overflow: hidden; white-space: nowrap; transition: opacity var(--transition); }
.brand-name { font-weight: 700; font-size: 16px; letter-spacing: -0.01em; color: var(--text-strong); line-height: 1.2; }
.brand-name span { color: var(--primary); }
.brand-sub { font-size: 10px; font-weight: 500; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.5px; }

/* Nav */
.shell-nav { flex: 1; overflow-y: auto; padding: 0; scrollbar-width: thin; scrollbar-color: transparent transparent; }
.shell-nav::-webkit-scrollbar { width: 5px; }
.shell-nav::-webkit-scrollbar-thumb { background: transparent; }
.shell-nav:hover::-webkit-scrollbar-thumb { background: var(--gray-300); }

.nav-label {
  font-size: 10.5px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 0.8px; color: var(--text-muted);
  padding: 0.7rem 0.75rem 0.35rem; white-space: nowrap;
}
.nav-list { list-style: none; padding: 0; margin: 0 0 0.3rem; }
.nav-item .nav-link {
  display: flex; align-items: center; gap: 0.7rem;
  padding: 0.5rem 0.75rem; border-radius: var(--radius-sm);
  color: var(--text-secondary); text-decoration: none;
  font-size: 14px; font-weight: 500; cursor: pointer;
  white-space: nowrap; position: relative; border: none; background: transparent;
  width: 100%; text-align: left; transition: background 0.15s ease, color 0.15s ease;
}
.nav-item .nav-link i { font-size: 18px; min-width: 22px; text-align: center; flex-shrink: 0; transition: color 0.15s ease; }
.nav-item .nav-link:hover { background: var(--hover-bg); color: var(--text-strong); }
.nav-item .nav-link:hover i { color: var(--primary); }
.nav-item .nav-link.active { background: var(--active-bg); color: var(--active-color); font-weight: 600; }
.nav-item .nav-link.active i { color: var(--active-color); }
.nav-item .nav-link.active::before {
  content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 20px; background: var(--primary); border-radius: 0 4px 4px 0;
}
.badge-nav {
  margin-left: auto; background: var(--primary); color: #fff;
  font-size: 10px; font-weight: 600; padding: 1px 7px;
  border-radius: 50px;
}

/* Footer */
.shell-footer {
  border-top: 1px solid var(--border);
  padding: 0.6rem 0.4rem 0.2rem; flex-shrink: 0;
  display: flex; flex-direction: column; gap: 0.3rem;
}
.user-card {
  display: flex; align-items: center; gap: 0.65rem;
  padding: 0.45rem 0.5rem; border-radius: var(--radius-sm);
  cursor: pointer; transition: background 0.15s ease;
}
.user-card:hover, .user-card:focus-visible { background: var(--hover-bg); }
.user-avatar {
  width: 36px; height: 36px; min-width: 36px; border-radius: 50%;
  background: var(--primary-gradient); display: flex; align-items: center;
  justify-content: center; color: #fff; font-size: 12px; font-weight: 600;
  box-shadow: 0 3px 8px rgba(37, 99, 235, 0.25); flex-shrink: 0;
}
.user-avatar img { width: 100%; height: 100%; object-fit: cover; }
.user-info { flex: 1; overflow: hidden; min-width: 0; }
.user-name { font-weight: 600; font-size: 13.5px; color: var(--text-strong); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.user-role { font-size: 11.5px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.logout-btn {
  display: flex; align-items: center; gap: 0.5rem; justify-content: center;
  padding: 0.45rem; border-radius: var(--radius-sm); border: none;
  background: transparent; color: var(--text-secondary); font-size: 13.5px; font-weight: 500;
  cursor: pointer; transition: all 0.15s ease; white-space: nowrap;
}
.logout-btn:hover { background: var(--danger-soft); color: var(--danger); }
.logout-btn i { font-size: 1rem; }
.logout-btn:hover i { color: var(--danger); }

/* ════════ MAIN ════════ */
.shell-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }

.shell-navbar {
  position: sticky; top: 0; z-index: 1030;
  height: var(--navbar-h); flex-shrink: 0;
  background: color-mix(in srgb, var(--surface) 90%, transparent);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--border);
  box-shadow: var(--shadow-xs);
  display: flex; align-items: center; gap: 0.6rem;
  padding: 0 1rem 0 1.1rem;
}

.menu-toggle {
  display: flex; width: 38px; height: 38px; border: none;
  background: transparent; border-radius: var(--radius-sm); color: var(--text);
  font-size: 1.25rem; cursor: pointer; align-items: center; justify-content: center;
  transition: all var(--transition);
}
.menu-toggle:hover { background: var(--gray-100); color: var(--primary); }

.navbar-brand-mobile { display: none; align-items: center; gap: 0.5rem; font-weight: 700; font-size: 15px; color: var(--text-strong); }
.navbar-brand-mobile i { color: var(--primary); font-size: 1.15rem; }
.navbar-brand-mobile span span { color: var(--primary); }

.navbar-spacer { flex: 1; }

/* Global search */
.global-search {
  position: relative;
  max-width: 320px;
  width: 100%;
}
.global-search form {
  position: relative;
  display: flex;
  align-items: center;
}
.global-search form > i {
  position: absolute; left: 12px; color: var(--gray-400); font-size: 0.9rem; pointer-events: none;
}
.global-search input {
  width: 100%; height: 38px; border-radius: 10px;
  border: 1px solid var(--border); background: var(--gray-50);
  font-size: 14px; padding: 0 2.2rem 0 2.3rem; color: var(--text-strong);
  transition: all var(--transition); font-family: inherit;
}
.global-search input:focus {
  outline: none; border-color: var(--primary); background: var(--surface);
  box-shadow: 0 0 0 3px var(--primary-soft);
}
.search-hint {
  position: absolute; right: 10px; top: 50%; transform: translateY(-50%);
  font-family: inherit; font-size: 11px; color: var(--text-muted);
  background: var(--gray-100); border: 1px solid var(--border); border-radius: 6px;
  padding: 1px 6px;
}
.global-results {
  position: absolute; top: calc(100% + 8px); left: 0; right: 0;
  background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius);
  box-shadow: var(--shadow-lg); padding: 0.3rem; z-index: 1050;
  max-height: 300px; overflow-y: auto;
}
.global-result {
  display: flex; align-items: center; gap: 0.6rem;
  padding: 0.5rem 0.6rem; border-radius: var(--radius-sm);
  color: var(--text); text-decoration: none; font-size: 13.5px;
  transition: background 0.15s ease;
}
.global-result:hover { background: var(--hover-bg); }
.global-result i { color: var(--primary); font-size: 1rem; width: 20px; text-align: center; }
.global-result-label { font-weight: 500; }
.global-result-path { margin-left: auto; font-size: 11px; color: var(--text-muted); }
.global-results-empty { padding: 0.7rem 0.6rem; font-size: 13px; color: var(--text-muted); text-align: center; }

.navbar-actions { display: flex; align-items: center; gap: 0.2rem; }

.icon-btn {
  position: relative; width: 38px; height: 38px;
  display: flex; align-items: center; justify-content: center;
  border-radius: var(--radius-sm); border: none; background: transparent;
  color: var(--text-secondary); font-size: 1.1rem; cursor: pointer; transition: all var(--transition);
}
.icon-btn:hover { background: var(--gray-100); color: var(--primary); }
.badge-count {
  position: absolute; top: 3px; right: 3px; background: var(--danger); color: #fff;
  font-size: 9.5px; font-weight: 700; padding: 1px 5px;
  border-radius: 50px; border: 2px solid var(--surface); min-width: 16px;
  text-align: center; line-height: 1.3;
}

/* Nav dropdowns (notifications / messages / user) */
.nav-dropdown { position: relative; }
.nav-dropdown-panel {
  position: absolute; right: 0; top: calc(100% + 8px);
  min-width: 260px; background: var(--surface); border-radius: var(--radius);
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border); overflow: hidden;
  opacity: 0; visibility: hidden; transform: translateY(-6px);
  transition: all 0.18s ease; z-index: 1050;
}
.nav-dropdown.open .nav-dropdown-panel { opacity: 1; visibility: visible; transform: translateY(0); }
.nav-dropdown-head {
  display: flex; align-items: center; justify-content: space-between;
  gap: 0.6rem; padding: 0.7rem 1rem; border-bottom: 1px solid var(--border);
  font-size: 14px;
}
.text-btn {
  border: none; background: transparent; color: var(--primary);
  font-size: 12.5px; font-weight: 600; cursor: pointer; padding: 2px 4px;
  border-radius: 6px;
}
.text-btn:hover { background: var(--primary-soft); }
.nav-dropdown-list { max-height: 280px; overflow-y: auto; padding: 0.35rem; }
.nav-dropdown-item {
  display: flex; align-items: center; gap: 0.65rem; width: 100%;
  padding: 0.55rem 0.6rem; border: none; background: transparent;
  color: var(--text); font-size: 13.5px; font-family: inherit; text-align: left;
  border-radius: var(--radius-sm); cursor: pointer; transition: background 0.15s ease;
}
.nav-dropdown-item:hover { background: var(--hover-bg); }
.nav-dropdown-item.unread { background: var(--primary-soft); }
.nav-dropdown-item i { font-size: 1rem; width: 20px; text-align: center; color: var(--text-muted); }
.nav-dropdown-item.text-danger:hover { background: var(--danger-soft); color: var(--danger); }
.nd-dot { width: 8px; height: 8px; min-width: 8px; border-radius: 50%; background: var(--primary); }
.nd-dot.read { background: var(--gray-300); }
.nd-body { display: flex; flex-direction: column; min-width: 0; }
.nd-title { font-weight: 600; color: var(--text-strong); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nd-time, .nd-text { font-size: 12px; color: var(--text-muted); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.nd-avatar {
  width: 30px; height: 30px; min-width: 30px; border-radius: 50%;
  background: var(--primary-soft); color: var(--primary-dark);
  display: flex; align-items: center; justify-content: center;
  font-size: 11px; font-weight: 700;
}
.nav-dropdown-empty { padding: 1rem; text-align: center; font-size: 13px; color: var(--text-muted); }
.nav-dropdown-foot {
  padding: 0.6rem 1rem; border-top: 1px solid var(--border);
  text-align: center; font-size: 12.5px;
}
.nav-dropdown-foot a { color: var(--primary); font-weight: 600; }
.nav-dropdown-foot span { color: var(--text-muted); }

/* User dropdown */
.user-trigger {
  display: flex; align-items: center; gap: 0.55rem;
  padding: 0.3rem 0.55rem; border-radius: 10px; border: none;
  background: transparent; cursor: pointer; transition: all var(--transition);
}
.user-trigger:hover { background: var(--gray-100); }
.user-avatar-sm {
  width: 34px; height: 34px; border-radius: 50%; overflow: hidden;
  display: flex; align-items: center; justify-content: center;
  background: var(--primary-gradient); color: #fff; flex-shrink: 0;
  font-size: 11px; font-weight: 600;
}
.user-avatar-sm img { width: 100%; height: 100%; object-fit: cover; }
.trigger-info { line-height: 1.2; text-align: left; }
.trigger-name { font-weight: 600; font-size: 13.5px; color: var(--text-strong); max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.trigger-role { font-size: 11.5px; color: var(--text-muted); max-width: 140px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.trigger-caret { font-size: 0.65rem; color: var(--gray-400); transition: transform var(--transition); }
.nav-dropdown.open .trigger-caret { transform: rotate(180deg); }

.dropdown-head { display: flex; align-items: center; gap: 0.65rem; padding: 0.7rem 1rem; }
.dropdown-divider { margin: 0.2rem 0; border-top: 1px solid var(--border); }
.nav-dropdown-panel .nav-dropdown-item { padding: 0.6rem 1rem; }
.nav-dropdown-panel .nav-dropdown-item i { color: var(--text-muted); }
.nav-dropdown-panel .nav-dropdown-item:hover i { color: inherit; }
.nav-dropdown-panel .nav-dropdown-item.text-danger:hover i { color: var(--danger); }

.shell-content { flex: 1; padding: 1.5rem; overflow-y: auto; }

.shell-overlay { display: none; }

/* ════════ COLLAPSED (desktop) ════════ */
.app-shell.sidebar-collapsed .shell-sidebar { width: var(--sidebar-w-collapsed); }
.app-shell.sidebar-collapsed .brand-text,
.app-shell.sidebar-collapsed .nav-text,
.app-shell.sidebar-collapsed .logout-text,
.app-shell.sidebar-collapsed .user-info { opacity: 0; width: 0; overflow: hidden; }
.app-shell.sidebar-collapsed .shell-brand { justify-content: center; padding: 0.4rem 0 0.7rem; }
.app-shell.sidebar-collapsed .nav-label { opacity: 0; height: 0; margin: 0; padding: 0; overflow: hidden; }
.app-shell.sidebar-collapsed .nav-item .nav-link { justify-content: center; padding: 0.55rem; gap: 0; }
.app-shell.sidebar-collapsed .nav-item .nav-link i { margin: 0; font-size: 19px; }
.app-shell.sidebar-collapsed .badge-nav { display: none; }
.app-shell.sidebar-collapsed .shell-footer { align-items: center; }
.app-shell.sidebar-collapsed .user-card { justify-content: center; padding: 0.45rem 0; }
.app-shell.sidebar-collapsed .logout-btn { padding: 0.5rem; }

/* ════════ RESPONSIVE (mobile drawer) ════════ */
@media (max-width: 991.98px) {
  .shell-sidebar {
    position: fixed; top: 0; left: 0; transform: translateX(-100%);
    box-shadow: 0 0 40px rgba(15, 23, 42, 0.18); border-right: none;
  }
  .app-shell.mobile-open .shell-sidebar { transform: translateX(0); }
  .app-shell.mobile-open .shell-overlay {
    display: block; position: fixed; inset: 0; background: rgba(15, 23, 42, 0.45);
    z-index: 1035; backdrop-filter: blur(2px);
  }
  .menu-toggle { display: flex; }
  .navbar-brand-mobile { display: flex; }
  .global-search { display: none; }
  .trigger-info { display: none; }
  .shell-content { padding: 1rem; }
}

@media (max-width: 575.98px) {
  .shell-navbar { padding: 0 0.7rem; gap: 0.4rem; }
  .shell-content { padding: 0.75rem; }
  .nav-dropdown-panel { position: fixed; left: 0.75rem; right: 0.75rem; top: calc(var(--navbar-h) + 6px); min-width: 0; }
}
</style>
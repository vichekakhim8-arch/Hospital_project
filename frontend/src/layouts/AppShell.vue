<template>
  <div class="app-shell" :class="{ 'sidebar-collapsed': isCollapsed, 'mobile-open': isMobileOpen, 'pos-mode': isPosMode }">

    <!-- ═══════════ SIDEBAR ═══════════ -->
    <aside class="shell-sidebar" aria-label="Sidebar">
      <!-- Brand -->
      <div class="shell-brand">
        <div class="brand-icon" aria-hidden="true">
          <i class="bi bi-heart-pulse-fill"></i>
        </div>
        <div class="brand-text">
          <div class="brand-name">Smart<span>Hospital</span></div>
          <div class="brand-sub">{{ t('layout.brand.sub') }}</div>
        </div>
      </div>

      <!-- Navigation -->
      <nav class="shell-nav" aria-label="Main navigation">
        <div v-for="group in navGroups" :key="group.key" class="nav-group">
          <div v-if="group.items.length" class="nav-label">{{ group.label }}</div>
          <ul class="nav-list" v-if="group.items.length">
            <li class="nav-item" v-for="item in group.items" :key="item.key">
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
        </div>
      </nav>

      <!-- Footer / User -->
      <div class="shell-footer">
        <div class="user-card" @click="goToProfile" role="button" tabindex="0" @keydown.enter="goToProfile">
          <div class="user-avatar">{{ initials(user?.name) }}</div>
          <div class="user-info">
            <div class="user-name">{{ user?.name || t('layout.sidebar.user') }}</div>
            <div class="user-role">{{ user?.role || '—' }}</div>
          </div>
        </div>
        <button class="logout-btn" type="button" @click="handleLogout">
          <i class="bi bi-box-arrow-right" aria-hidden="true"></i>
          <span class="logout-text">{{ t('layout.sidebar.logout') }}</span>
        </button>
      </div>
    </aside>

    <!-- Mobile overlay -->
    <div class="shell-overlay" @click="isMobileOpen = false" aria-hidden="true"></div>

    <!-- ═══════════ MAIN ═══════════ -->
    <div class="shell-main">
      <!-- Top Navbar -->
      <header class="shell-navbar">
        <button v-if="isPosMode" class="pos-exit-btn" type="button" @click="exitPos" :aria-label="t('layout.navbar.exitPosAria')">
          <i class="bi bi-arrow-left" aria-hidden="true"></i>
          <span>{{ t('layout.navbar.exitPos') }}</span>
        </button>
        <button class="menu-toggle" type="button" @click="toggleSidebar" :aria-label="menuToggleLabel" :title="menuToggleLabel">
          <i class="bi" :class="menuToggleIcon" aria-hidden="true"></i>
        </button>

        <div class="navbar-brand-mobile">
          <i class="bi" :class="isPosMode ? 'bi-cash-register' : 'bi-heart-pulse-fill'" aria-hidden="true"></i>
          <span>Smart<span>Hospital</span></span>
        </div>

        <div class="navbar-spacer"></div>

        <!-- Global search (distinct from page-level search) -->
        <div class="global-search" :class="{ open: searchOpen }" @click="searchOpen = true">
          <form role="search" @submit.prevent="handleGlobalSearch">
            <i class="bi bi-search" aria-hidden="true"></i>
            <input
              type="search"
              :placeholder="t('layout.navbar.searchPlaceholder')"
              v-model="searchQuery"
              @focus="searchOpen = true"
              @keydown.escape="searchOpen = false"
              :aria-label="t('layout.navbar.searchAria')"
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
              {{ t('layout.navbar.noMatches', { query: searchQuery }) }}
            </div>
          </div>
        </div>

        <!-- Actions -->
        <div class="navbar-actions">
          <ThemeToggle class="shell-icon-btn" />
          <LanguageSwitcher class="shell-lang-switch" />

          <div class="nav-dropdown" :class="{ open: isNotificationsOpen }">
            <button class="icon-btn" type="button" @click="toggleNotifications" :aria-label="t('layout.navbar.notifications')">
              <i class="bi bi-bell" aria-hidden="true"></i>
              <span v-if="unreadCount" class="badge-count">{{ unreadCount }}</span>
            </button>
            <div class="nav-dropdown-panel notif-panel">
              <div class="nav-dropdown-head">
                <strong>{{ t('layout.navbar.notifications') }}</strong>
                <button type="button" class="text-btn" @click="markAllRead">{{ t('layout.navbar.markAllRead') }}</button>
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
                    <span class="nd-time">{{ n.time || n.created_at }}</span>
                  </span>
                </button>
                <div v-if="!notifications.length" class="nav-dropdown-empty">{{ t('layout.navbar.noNotifications') }}</div>
              </div>
              <div v-if="canViewNotifications" class="nav-dropdown-foot">
                <a href="#" @click.prevent="goNotifications">{{ t('layout.navbar.viewAllNotifications') }}</a>
              </div>
            </div>
          </div>

          <div class="nav-dropdown user-dropdown" :class="{ open: isUserMenuOpen }">
            <button class="user-trigger" type="button" @click="toggleUserMenu" :aria-label="t('layout.navbar.accountMenu')">
              <div class="user-avatar-sm">{{ initials(user?.name) }}</div>
              <div class="trigger-info">
                <div class="trigger-name">{{ user?.name || t('layout.sidebar.user') }}</div>
                <div class="trigger-role">{{ user?.role || '—' }}</div>
              </div>
              <i class="bi bi-chevron-down trigger-caret" aria-hidden="true"></i>
            </button>

            <div class="nav-dropdown-panel">
              <div class="dropdown-head">
                <div class="user-avatar-sm">{{ initials(user?.name) }}</div>
                <div>
                  <div class="trigger-name">{{ user?.name || t('layout.sidebar.user') }}</div>
                  <div class="trigger-role">{{ user?.role || '—' }}</div>
                </div>
              </div>
              <div class="dropdown-divider"></div>
              <a class="nav-dropdown-item" href="#" @click.prevent="goToProfile">
                <i class="bi bi-person" aria-hidden="true"></i> {{ t('layout.navbar.myProfile') }}
              </a>
              <a class="nav-dropdown-item" href="#" @click.prevent="goToSettings">
                <i class="bi bi-gear" aria-hidden="true"></i> {{ t('layout.navbar.settings') }}
              </a>
              <button class="nav-dropdown-item" type="button" @click="openSwitchAccountModal">
                <i class="bi bi-arrow-left-right" aria-hidden="true"></i>
                {{ t('layout.navbar.switchAccount') }}
              </button>

              <div class="dropdown-divider"></div>
              <a class="nav-dropdown-item text-danger" href="#" @click.prevent="handleLogout">
                <i class="bi bi-box-arrow-right" aria-hidden="true"></i> {{ t('layout.navbar.logout') }}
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

    <Transition name="sub-dock">
      <nav :key="route.path" class="sub-dock" aria-label="Contextual navigation">
        <span class="sub-dock-pointer" aria-hidden="true"></span>
        <button class="sub-dock-scroll" type="button" :aria-label="t('layout.subdock.scrollLeft')" @click="scrollSubDock(-1)">
          <i class="bi bi-chevron-left" aria-hidden="true"></i>
        </button>
        <div ref="subDockScroller" class="sub-dock-items">
          <button
            v-for="item in (dockContext?.items || [])"
            :key="item.label"
            type="button"
            class="sub-dock-item"
            :class="{ active: isSubDockActive(item) }"
            :aria-current="isSubDockActive(item) ? 'page' : undefined"
            @click="navigateSubDock(item)"
          >
            <i :class="item.icon" aria-hidden="true"></i>
            <span>{{ item.label }}</span>
          </button>
        </div>
        <button class="sub-dock-scroll" type="button" :aria-label="t('layout.subdock.scrollRight')" @click="scrollSubDock(1)">
          <i class="bi bi-chevron-right" aria-hidden="true"></i>
        </button>
      </nav>
    </Transition>

  <Transition name="switch-modal">
    <div v-if="isSwitchAccountModalOpen" class="switch-modal-backdrop" @click.self="closeSwitchAccountModal">
      <section class="switch-modal" role="dialog" aria-modal="true" aria-labelledby="switch-account-title">
        <div class="switch-modal-head">
          <div>
            <span class="switch-modal-eyebrow"><i class="bi bi-shield-lock" aria-hidden="true"></i> {{ t('layout.switchAccount.eyebrow') }}</span>
            <h2 id="switch-account-title">{{ t('layout.switchAccount.title') }}</h2>
            <p>{{ t('layout.switchAccount.subtitle') }}</p>
          </div>
          <button class="switch-modal-close" type="button" :aria-label="t('layout.switchAccount.closeAria')" @click="closeSwitchAccountModal">
            <i class="bi bi-x-lg" aria-hidden="true"></i>
          </button>
        </div>

        <form class="switch-form" novalidate @submit.prevent="submitSwitchAccount">
          <div class="switch-field">
            <label for="switch-account-email">{{ t('layout.switchAccount.email') }}</label>
            <div class="switch-input-wrap">
              <i class="bi bi-envelope" aria-hidden="true"></i>
              <input id="switch-account-email" v-model.trim="switchForm.email" type="email" autocomplete="email" :placeholder="t('layout.switchAccount.emailPlaceholder')" :aria-invalid="Boolean(switchErrors.email)" />
            </div>
            <span v-if="switchErrors.email" class="switch-error">{{ switchErrors.email }}</span>
          </div>

          <div class="switch-field">
            <label for="switch-account-password">{{ t('layout.switchAccount.password') }}</label>
            <div class="switch-input-wrap">
              <i class="bi bi-lock" aria-hidden="true"></i>
              <input id="switch-account-password" v-model="switchForm.password" :type="showSwitchPassword ? 'text' : 'password'" autocomplete="current-password" :placeholder="t('layout.switchAccount.passwordPlaceholder')" :aria-invalid="Boolean(switchErrors.password)" />
              <button class="password-toggle" type="button" :aria-label="showSwitchPassword ? t('layout.switchAccount.hidePassword') : t('layout.switchAccount.showPassword')" @click="showSwitchPassword = !showSwitchPassword">
                <i class="bi" :class="showSwitchPassword ? 'bi-eye-slash' : 'bi-eye'" aria-hidden="true"></i>
              </button>
            </div>
            <span v-if="switchErrors.password" class="switch-error">{{ switchErrors.password }}</span>
          </div>

          <label class="remember-device">
            <input v-model="switchForm.remember" type="checkbox" />
            <span>{{ t('layout.switchAccount.rememberDevice') }}</span>
          </label>

          <span v-if="switchErrors.form" class="switch-error switch-form-error" role="alert">{{ switchErrors.form }}</span>

          <div class="switch-modal-actions">
            <button class="btn btn-ghost" type="button" :disabled="isSwitchingAccount" @click="closeSwitchAccountModal">{{ t('layout.switchAccount.cancel') }}</button>
            <button class="btn btn-primary" type="submit" :disabled="isSwitchingAccount">
              <span v-if="isSwitchingAccount" class="btn-spinner" aria-hidden="true"></span>
              <i v-else class="bi bi-box-arrow-in-right" aria-hidden="true"></i>
              {{ t('layout.switchAccount.submit') }}
            </button>
          </div>
        </form>
      </section>
    </div>
  </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore, getDashboardRouteForRole, normalizeRole } from '../stores/authStore'
import { useNotificationStore } from '../stores/notificationStore'
import ThemeToggle from '../components/common/ThemeToggle.vue'
import LanguageSwitcher from '../components/common/LanguageSwitcher.vue'

const { t } = useI18n()
const router = useRouter()
const route = useRoute()
const auth = useAuthStore()
const notifStore = useNotificationStore()

// ── State ──
const isCollapsed = ref(false)
const isMobileOpen = ref(false)
const isUserMenuOpen = ref(false)
const isSwitchAccountModalOpen = ref(false)
const showSwitchPassword = ref(false)
const isSwitchingAccount = ref(false)
const switchForm = ref({ email: '', password: '', remember: false })
const switchErrors = ref({ email: '', password: '', form: '' })
const isNotificationsOpen = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')
const isPosMode = computed(() => route.path === '/pharmacy/pos')
const subDockScroller = ref(null)

const SUB_DOCKS = {
  pos: {
    key: 'pos',
    items: [
      { label: 'layout.subdock.products', icon: 'bi bi-grid-3x3-gap', path: '/pharmacy/pos' },
      { label: 'layout.subdock.modifiers', icon: 'bi bi-sliders2' },
      { label: 'layout.subdock.contact', icon: 'bi bi-person-lines-fill' },
      { label: 'layout.subdock.expense', icon: 'bi bi-wallet2' },
      { label: 'layout.subdock.addPurchase', icon: 'bi bi-bag-plus' },
      { label: 'layout.subdock.stockCount', icon: 'bi bi-clipboard2-check', path: '/pharmacy/stock' },
      { label: 'layout.sidebar.reports', icon: 'bi bi-bar-chart-line', path: '/pharmacy/reports' },
      { label: 'layout.subdock.delivery', icon: 'bi bi-truck' },
    ],
  },
  inventory: {
    key: 'inventory',
    items: [
      { label: 'layout.sidebar.medicines', icon: 'bi bi-capsule', path: '/pharmacy/medicines' },
      { label: 'layout.sidebar.categories', icon: 'bi bi-tags', path: '/pharmacy/categories' },
      { label: 'layout.sidebar.suppliers', icon: 'bi bi-truck', path: '/pharmacy/suppliers' },
      { label: 'layout.subdock.stockAdjustment', icon: 'bi bi-box-seam', path: '/pharmacy/stock' },
      { label: 'layout.subdock.lowStockAlerts', icon: 'bi bi-exclamation-triangle', path: '/pharmacy/medicines' },
    ],
  },
  patients: {
    key: 'patients',
    items: [
      { label: 'layout.subdock.patientList', icon: 'bi bi-people-fill', path: '/admin/patients' },
      { label: 'Medical History', icon: 'bi bi-file-medical', path: '/admin/records' },
      { label: 'layout.sidebar.prescriptions', icon: 'bi bi-prescription2', path: '/admin/records' },
      { label: 'layout.sidebar.appointments', icon: 'bi bi-calendar-event', path: '/admin/appointments' },
    ],
  },
  dashboard: {
    key: 'dashboard',
    items: [
      { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/dashboard' },
      { label: 'layout.sidebar.appointments', icon: 'bi bi-calendar-event', path: '/admin/appointments' },
      { label: 'layout.sidebar.reports', icon: 'bi bi-bar-chart-line', path: '/admin/reports' },
    ],
  },
}

const messageCount = ref(0)
const messages = ref([])

const user = computed(() => auth.user || { name: 'User', role: '—' })
const notifications = computed(() => notifStore.items)
const unreadCount = computed(() => notifStore.unreadCount)
const canViewNotifications = computed(() => ['admin', 'super-admin'].includes(normalizeRole(user.value?.role)))

// ── Navigation (role-aware) ──
const NAV = {
  'super-admin': [
    {
      label: 'Overview',
      items: [
        { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/super-admin/dashboard' },
      ],
    },
    {
      label: 'Administration',
      items: [
        { label: 'layout.sidebar.users', icon: 'bi bi-people', path: '/super-admin/users' },
        { label: 'layout.sidebar.roles', icon: 'bi bi-shield-check', path: '/super-admin/roles' },
        { label: 'layout.sidebar.permissions', icon: 'bi bi-key', path: '/super-admin/permissions' },
        { label: 'layout.sidebar.auditLogs', icon: 'bi bi-journal-text', path: '/super-admin/audit-logs' },
        { label: 'layout.sidebar.backup', icon: 'bi bi-database', path: '/super-admin/backup' },
      ],
    },
    {
      label: 'Settings',
      items: [
        { label: 'layout.sidebar.systemSettings', icon: 'bi bi-sliders', path: '/super-admin/system-settings' },
        { label: 'layout.sidebar.hospitalSettings', icon: 'bi bi-hospital', path: '/super-admin/hospital-settings' },
        { label: 'layout.sidebar.reports', icon: 'bi bi-graph-up-arrow', path: '/super-admin/reports' },
      ],
    },
  ],
  admin: [
    {
      label: 'Overview',
      items: [
        { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/admin/dashboard' },
        { label: 'layout.sidebar.patients', icon: 'bi bi-people-fill', path: '/admin/patients' },
        { label: 'layout.sidebar.doctors', icon: 'bi bi-person-badge', path: '/admin/doctors' },
        { label: 'layout.sidebar.departments', icon: 'bi bi-building', path: '/admin/departments' },
      ],
    },
    {
      label: 'Clinical',
      items: [
        { label: 'layout.sidebar.appointments', icon: 'bi bi-calendar-event', path: '/admin/appointments' },
        { label: 'layout.sidebar.medicalRecords', icon: 'bi bi-file-medical', path: '/admin/records' },
        { label: 'layout.sidebar.pharmacy', icon: 'bi bi-capsule', path: '/pharmacy/dashboard' },
        { label: 'layout.sidebar.laboratory', icon: 'bi bi-eyedropper', path: '/admin/laboratory' },
      ],
    },
    {
      label: 'Operations',
      items: [
        { label: 'layout.sidebar.queue', icon: 'bi bi-clock-history', path: '/admin/queue' },
        { label: 'layout.sidebar.billing', icon: 'bi bi-receipt', path: '/admin/billing' },
        { label: 'layout.sidebar.reports', icon: 'bi bi-graph-up-arrow', path: '/admin/reports' },
        { label: 'layout.sidebar.notifications', icon: 'bi bi-bell', path: '/admin/notifications' },
      ],
    },
    {
      label: 'System',
      items: [
        { label: 'layout.sidebar.users', icon: 'bi bi-people', path: '/admin/users' },
        { label: 'layout.sidebar.roles', icon: 'bi bi-shield-check', path: '/admin/roles' },
        { label: 'layout.sidebar.permissions', icon: 'bi bi-key', path: '/admin/permissions' },
        { label: 'layout.sidebar.settings', icon: 'bi bi-gear', path: '/admin/settings' },
      ],
    },
  ],
  doctor: [
    {
      label: 'Overview',
      items: [
        { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/doctor/dashboard' },
        { label: 'layout.sidebar.appointments', icon: 'bi bi-calendar-event', path: '/doctor/appointments' },
        { label: 'layout.sidebar.patients', icon: 'bi bi-people-fill', path: '/doctor/patients' },
      ],
    },
    {
      label: 'Clinical',
      items: [
        { label: 'layout.sidebar.diagnosis', icon: 'bi bi-clipboard2-pulse', path: '/doctor/diagnosis' },
        { label: 'layout.sidebar.medicalRecords', icon: 'bi bi-file-medical', path: '/doctor/records' },
        { label: 'layout.sidebar.prescriptions', icon: 'bi bi-prescription2', path: '/doctor/prescriptions' },
      ],
    },
  ],
  nurse: [
    {
      label: 'Overview',
      items: [
        { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/nurse/dashboard' },
        { label: 'layout.sidebar.patients', icon: 'bi bi-people-fill', path: '/nurse/patients' },
        { label: 'layout.sidebar.vitalSigns', icon: 'bi bi-activity', path: '/nurse/vital-signs' },
      ],
    },
  ],
  pharmacy: [
    {
      label: 'Overview',
      items: [
        { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/pharmacy/dashboard' },
        { label: 'layout.sidebar.pos', icon: 'bi bi-cash-register', path: '/pharmacy/pos' },
      ],
    },
    {
      label: 'Inventory',
      items: [
        { label: 'layout.sidebar.medicines', icon: 'bi bi-capsule', path: '/pharmacy/medicines' },
        { label: 'layout.sidebar.categories', icon: 'bi bi-tags', path: '/pharmacy/categories' },
        { label: 'layout.sidebar.suppliers', icon: 'bi bi-truck', path: '/pharmacy/suppliers' },
        { label: 'layout.sidebar.stock', icon: 'bi bi-box-seam', path: '/pharmacy/stock' },
      ],
    },
    {
      label: 'Operations',
      items: [
        { label: 'layout.sidebar.prescriptions', icon: 'bi bi-prescription2', path: '/pharmacy/prescriptions' },
        { label: 'layout.sidebar.sales', icon: 'bi bi-receipt', path: '/pharmacy/sales' },
        { label: 'layout.sidebar.reports', icon: 'bi bi-graph-up-arrow', path: '/pharmacy/reports' },
      ],
    },
  ],
  receptionist: [
    {
      label: 'Overview',
      items: [
        { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/receptionist/dashboard' },
        { label: 'layout.sidebar.appointments', icon: 'bi bi-calendar-check', path: '/receptionist/appointments' },
        { label: 'layout.sidebar.patientRegistration', icon: 'bi bi-person-plus', path: '/receptionist/patient-registration' },
        { label: 'layout.sidebar.queue', icon: 'bi bi-ticket-detailed', path: '/receptionist/queue' },
      ],
    },
  ],
  'lab-technician': [
    {
      label: 'Overview',
      items: [
        { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/laboratory/dashboard' },
      ],
    },
    {
      label: 'Laboratory',
      items: [
        { label: 'layout.sidebar.tests', icon: 'bi bi-clipboard2-pulse', path: '/laboratory/tests' },
        { label: 'layout.sidebar.requests', icon: 'bi bi-inbox', path: '/laboratory/requests' },
        { label: 'layout.sidebar.results', icon: 'bi bi-flask', path: '/laboratory/results' },
      ],
    },
  ],
  patient: [
    {
      label: 'Overview',
      items: [
        { label: 'layout.sidebar.dashboard', icon: 'bi bi-grid-1x2-fill', path: '/patient/dashboard' },
        { label: 'layout.sidebar.appointments', icon: 'bi bi-calendar-event', path: '/patient/appointments' },
        { label: 'layout.sidebar.bookAppointment', icon: 'bi bi-calendar-plus', path: '/patient/book-appointment' },
        { label: 'layout.sidebar.queue', icon: 'bi bi-clock-history', path: '/patient/queue' },
      ],
    },
    {
      label: 'Health',
      items: [
        { label: 'layout.sidebar.prescriptions', icon: 'bi bi-prescription2', path: '/patient/prescriptions' },
        { label: 'layout.sidebar.labResults', icon: 'bi bi-flask', path: '/patient/lab-results' },
        { label: 'Medical History', icon: 'bi bi-file-medical', path: '/patient/history' },
      ],
    },
    {
      label: 'Account',
      items: [
        { label: 'layout.sidebar.bills', icon: 'bi bi-receipt', path: '/patient/bills' },
        { label: 'layout.sidebar.profile', icon: 'bi bi-person', path: '/patient/profile' },
      ],
    },
  ],
}

const navGroups = computed(() => {
  const role = normalizeRole(user.value?.role)
  const groups = NAV[role] || NAV.admin
  return groups.map((group) => ({
    key: group.label,
    label: t(group.label),
    items: group.items.map((item) => {
      const translated = { ...item, key: item.label, label: t(item.label) }
      return item.path === '/admin/notifications' && unreadCount.value
        ? { ...translated, badge: String(unreadCount.value) }
        : translated
    }),
  }))
})

const dockContext = computed(() => {
  const path = route.path
  let dock
  if (path.startsWith('/pharmacy/pos')) dock = SUB_DOCKS.pos
  else if (path.startsWith('/pharmacy/medicines') || path.startsWith('/pharmacy/categories') || path.startsWith('/pharmacy/suppliers') || path.startsWith('/pharmacy/stock')) dock = SUB_DOCKS.inventory
  else if (path.includes('/patients') || path.includes('/records') || path.includes('/appointments')) dock = SUB_DOCKS.patients
  else dock = SUB_DOCKS.dashboard
  return {
    ...dock,
    items: (dock?.items || []).map((item) => ({ ...item, key: item.label, label: t(item.label) })),
  }
})

const isSubDockActive = (item) => Boolean(item.path && (route.path === item.path || route.path.startsWith(`${item.path}/`)))

const navigateSubDock = (item) => {
  if (item.path) router.push(item.path)
}

const scrollSubDock = (direction) => {
  subDockScroller.value?.scrollBy({ left: direction * 220, behavior: 'smooth' })
}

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
const exitPos = () => router.push('/dashboard')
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
}
const toggleNotifications = () => {
  isNotificationsOpen.value = !isNotificationsOpen.value
  isUserMenuOpen.value = false
}

const markAllRead = () => notifStore.markAllRead()
const openNotification = (n) => {
  if (!n.read) {
    notifStore.markRead(n.id)
  }
  isNotificationsOpen.value = false
  goNotifications()
}
const goNotifications = () => {
  isNotificationsOpen.value = false
  const role = normalizeRole(user.value?.role)
  const path = role === 'super-admin' ? '/super-admin/dashboard' : '/admin/notifications'
  router.push(path)
}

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

const openSwitchAccountModal = () => {
  isUserMenuOpen.value = false
  switchForm.value = { email: '', password: '', remember: Boolean(localStorage.getItem('smart_hospital_remember_switch')) }
  switchErrors.value = { email: '', password: '', form: '' }
  showSwitchPassword.value = false
  isSwitchAccountModalOpen.value = true
}

const closeSwitchAccountModal = () => {
  if (isSwitchingAccount.value) return
  isSwitchAccountModalOpen.value = false
}

const submitSwitchAccount = async () => {
  switchErrors.value = { email: '', password: '', form: '' }
  const email = switchForm.value.email
  const password = switchForm.value.password
  if (!email) switchErrors.value.email = t('layout.switchAccount.errors.emailRequired')
  else if (!/^\S+@\S+\.\S+$/.test(email)) switchErrors.value.email = t('layout.switchAccount.errors.emailInvalid')
  if (!password) switchErrors.value.password = t('layout.switchAccount.errors.passwordRequired')
  else if (password.length < 6) switchErrors.value.password = t('layout.switchAccount.errors.passwordShort')
  if (switchErrors.value.email || switchErrors.value.password) return

  isSwitchingAccount.value = true
  try {
    await auth.logout()
    const result = await auth.login({ email, password, name: email.split('@')[0].replace(/[._-]/g, ' ') })
    if (switchForm.value.remember) localStorage.setItem('smart_hospital_remember_switch', '1')
    else localStorage.removeItem('smart_hospital_remember_switch')
    isSwitchAccountModalOpen.value = false
    router.push(getDashboardRouteForRole(result.user.role))
  } catch (error) {
    switchErrors.value.form = error?.response?.data?.message || t('layout.switchAccount.errors.invalid')
  } finally {
    isSwitchingAccount.value = false
  }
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
  }
  if (!e.target.closest('.global-search')) {
    searchOpen.value = false
  }
}
const onKeydown = (e) => {
  if (e.key === 'Escape') {
    isUserMenuOpen.value = false
    isSwitchAccountModalOpen.value = false
    isNotificationsOpen.value = false
    searchOpen.value = false
  }
}
onMounted(() => {
  document.addEventListener('click', onDocClick)
  document.addEventListener('keydown', onKeydown)
  if (canViewNotifications.value) {
    notifStore.fetchNotifications().catch(() => {})
  }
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
  background: linear-gradient(180deg, #0f172a 0%, #16223b 100%);
  border-right: 1px solid rgba(148, 163, 184, 0.12);
  display: flex;
  flex-direction: column;
  padding: 0.6rem;
  overflow-y: auto;
  overflow-x: hidden;
  scrollbar-width: thin;
  scrollbar-color: #334155 transparent;
  box-shadow: 6px 0 24px rgba(15, 23, 42, 0.12);
  transition: width var(--transition), transform var(--transition);
  flex-shrink: 0;
  z-index: 1040;
}
.shell-sidebar::-webkit-scrollbar { width: 5px; }
.shell-sidebar::-webkit-scrollbar-thumb { background: transparent; }
.shell-sidebar:hover::-webkit-scrollbar-thumb { background: #334155; }

.shell-brand {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.4rem 0.4rem 0.7rem;
  border-bottom: 1px solid rgba(148, 163, 184, 0.14);
  margin-bottom: 0.6rem;
  flex-shrink: 0;
}
.brand-icon {
  width: 38px; height: 38px; min-width: 38px;
  background: linear-gradient(135deg, #0284c7 0%, #0d9488 100%);
  border-radius: 10px;
  display: flex; align-items: center; justify-content: center;
  color: #fff; font-size: 1.15rem;
  box-shadow: 0 4px 14px rgba(2, 132, 199, 0.35);
}
.brand-text { flex: 1; overflow: hidden; white-space: nowrap; transition: opacity var(--transition); }
.brand-name { font-weight: 700; font-size: 16px; letter-spacing: -0.01em; color: #f8fafc; line-height: 1.2; }
.brand-name span { color: #5eead4; }
.brand-sub { font-size: 10px; font-weight: 500; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.5px; }

/* Nav */
.shell-nav { flex: 1; overflow-y: auto; padding: 0; scrollbar-width: thin; scrollbar-color: transparent transparent; }
.shell-nav::-webkit-scrollbar { width: 5px; }
.shell-nav::-webkit-scrollbar-thumb { background: transparent; }
.shell-nav:hover::-webkit-scrollbar-thumb { background: #334155; }

.nav-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 10px; font-weight: 700; text-transform: uppercase;
  letter-spacing: 1px; color: #64748b;
  padding: 0.7rem 0.75rem 0.35rem; white-space: nowrap;
}
.nav-label::after {
  content: '';
  flex: 1;
  height: 1px;
  background: rgba(148, 163, 184, 0.12);
}
.nav-list { list-style: none; padding: 0; margin: 0 0 0.3rem; }
.nav-item .nav-link {
  display: flex; align-items: center; gap: 0.7rem;
  padding: 0.5rem 0.75rem; border-radius: 10px;
  color: #cbd5e1; text-decoration: none;
  font-size: 14px; font-weight: 500; cursor: pointer;
  white-space: nowrap; position: relative; border: none; background: transparent;
  width: 100%; text-align: left; transition: background 0.15s ease, color 0.15s ease;
}
.nav-item .nav-link i { font-size: 18px; min-width: 22px; text-align: center; flex-shrink: 0; color: #94a3b8; transition: color 0.15s ease; }
.nav-item .nav-link:hover { background: rgba(148, 163, 184, 0.1); color: #ffffff; }
.nav-item .nav-link:hover i { color: #7dd3fc; }
.nav-item .nav-link.active {
  background: rgba(2, 132, 199, 0.2);
  color: #ffffff; font-weight: 600;
}
.nav-item .nav-link.active i { color: #7dd3fc; }
.nav-item .nav-link.active::before {
  content: ''; position: absolute; left: 0; top: 50%; transform: translateY(-50%);
  width: 3px; height: 20px; background: #38bdf8; border-radius: 0 4px 4px 0;
}
.badge-nav {
  margin-left: auto; background: rgba(94, 234, 212, 0.22); color: #5eead4;
  font-size: 10px; font-weight: 600; padding: 1px 7px;
  border-radius: 50px;
}

/* Footer */
.shell-footer {
  border-top: 1px solid rgba(148, 163, 184, 0.14);
  padding: 0.6rem 0.4rem 0.2rem; flex-shrink: 0;
  display: flex; flex-direction: column; gap: 0.3rem;
}
.user-card {
  display: flex; align-items: center; gap: 0.65rem;
  padding: 0.45rem 0.5rem; border-radius: var(--radius-sm);
  cursor: pointer; transition: background 0.15s ease;
}
.user-card:hover, .user-card:focus-visible { background: rgba(148, 163, 184, 0.1); }
.user-avatar {
  width: 36px; height: 36px; min-width: 36px; border-radius: 50%;
  background: linear-gradient(135deg, #0284c7 0%, #0d9488 100%);
  display: flex; align-items: center;
  justify-content: center; color: #fff; font-size: 12px; font-weight: 600;
  box-shadow: 0 3px 10px rgba(2, 132, 199, 0.3); flex-shrink: 0;
}
.user-avatar img { width: 100%; height: 100%; object-fit: cover; }
.user-info { flex: 1; overflow: hidden; min-width: 0; }
.user-name { font-weight: 600; font-size: 13.5px; color: #f8fafc; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.user-role { font-size: 11.5px; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }

.logout-btn {
  display: flex; align-items: center; gap: 0.5rem; justify-content: center;
  padding: 0.45rem; border-radius: var(--radius-sm); border: none;
  background: transparent; color: #94a3b8; font-size: 13.5px; font-weight: 500;
  cursor: pointer; transition: all 0.15s ease; white-space: nowrap;
}
.logout-btn:hover { background: rgba(239, 68, 68, 0.12); color: #fca5a5; }
.logout-btn i { font-size: 1rem; }
.logout-btn:hover i { color: #f87171; }

/* ════════ MAIN ════════ */
.shell-main { flex: 1; display: flex; flex-direction: column; min-width: 0; }
.app-shell.pos-mode .shell-sidebar { display: none; }
.app-shell.pos-mode .shell-content { padding-bottom: 0; }
.app-shell.pos-mode .menu-toggle { display: none; }
.app-shell.pos-mode .navbar-brand-mobile { display: flex; }
.app-shell.pos-mode .global-search { display: none; }
.app-shell .shell-content { padding-bottom: 0; }

/* Contextual bottom dock — MOBILE ONLY. Desktop admin screens use the
   sidebar exclusively; a floating dock would compete with it. */
.sub-dock {
  position: fixed;
  z-index: 1000;
  left: 50%;
  bottom: 12px;
  display: none;
  align-items: center;
  width: calc(100vw - 1.5rem);
  min-height: 62px;
  padding: 0.4rem 0.5rem;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.97);
  box-shadow: 0 10px 28px rgba(15, 23, 42, 0.12);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transform: translateX(-50%);
}
@media (max-width: 991.98px) {
  .sub-dock { display: flex; }
  .sub-dock-pointer { display: none; }
  .app-shell .shell-content,
  .app-shell.pos-mode .shell-content { padding-bottom: 84px; }
}
.sub-dock-pointer {
  position: absolute;
  left: -7px;
  top: 50%;
  width: 13px;
  height: 13px;
  border-left: 1px solid #e2e8f0;
  border-bottom: 1px solid #e2e8f0;
  background: rgba(255, 255, 255, 0.95);
  transform: translateY(-50%) rotate(45deg);
}
.sub-dock-items {
  display: flex;
  align-items: stretch;
  justify-content: center;
  gap: 0.3rem;
  min-width: 0;
  flex: 1;
  overflow-x: auto;
  scroll-behavior: smooth;
  scrollbar-width: none;
}
.sub-dock-items::-webkit-scrollbar { display: none; }
.sub-dock-item {
  display: inline-flex;
  flex: 0 0 auto;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.25rem;
  min-width: 78px;
  min-height: 58px;
  padding: 0.35rem 0.55rem;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--text-secondary);
  font: inherit;
  font-size: 10.5px;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
  transition: background 180ms ease, color 180ms ease, transform 180ms ease, box-shadow 180ms ease;
}
.sub-dock-item i { font-size: 1.1rem; line-height: 1; }
.sub-dock-item:hover { background: var(--hover-bg); color: var(--primary); transform: translateY(-1px); }
.sub-dock-item.active { background: #eff6ff; color: var(--primary); box-shadow: inset 0 0 0 1px var(--primary-soft-2); }
.sub-dock-item.active i { color: var(--primary); }
.sub-dock-scroll {
  display: grid;
  flex: 0 0 auto;
  place-items: center;
  width: 30px;
  height: 38px;
  border: 1px solid var(--border);
  border-radius: 9px;
  background: var(--surface);
  color: var(--text-secondary);
  cursor: pointer;
  transition: background var(--transition), color var(--transition), border-color var(--transition);
}
.sub-dock-scroll:hover { border-color: var(--primary); background: var(--primary-soft); color: var(--primary); }
.sub-dock-enter-active,
.sub-dock-leave-active { transition: opacity 250ms ease-out, transform 250ms ease-out; }
.sub-dock-enter-from,
.sub-dock-leave-to { opacity: 0; transform: translateX(calc(-50% - 20px)) scale(0.96); }
.sub-dock-enter-to,
.sub-dock-leave-from { opacity: 1; transform: translateX(-50%) scale(1); }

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
.pos-exit-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  height: 36px;
  padding: 0 0.75rem;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
  color: var(--text-secondary);
  font-family: inherit;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: border-color var(--transition), background var(--transition), color var(--transition);
}
.pos-exit-btn:hover { border-color: var(--primary); background: var(--primary-soft); color: var(--primary); }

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

.shell-icon-btn {
  display: grid;
  width: 38px; height: 38px;
  place-items: center;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-secondary);
  font-size: 1.1rem;
  cursor: pointer;
  transition: all var(--transition);
}
.shell-icon-btn:hover { background: var(--gray-100); color: var(--primary); }

.shell-lang-switch {
  margin-right: 0.3rem;
  display: flex;
  align-items: center;
}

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

/* Secure account-switch dialog */
.switch-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 2000;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(15, 23, 42, 0.42);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}
.switch-modal {
  width: min(100%, 440px);
  padding: 1.5rem;
  border: 1px solid rgba(226, 232, 240, 0.9);
  border-radius: 12px;
  background: var(--surface);
  box-shadow: 0 24px 60px rgba(15, 23, 42, 0.22);
}
.switch-modal-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; }
.switch-modal-eyebrow { display: inline-flex; align-items: center; gap: 0.35rem; color: var(--primary); font-size: 11px; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase; }
.switch-modal h2 { margin: 0.35rem 0 0; font-size: 20px; }
.switch-modal-head p { margin: 0.35rem 0 0; color: var(--text-secondary); font-size: 13px; }
.switch-modal-close { display: grid; place-items: center; width: 32px; height: 32px; border: 0; border-radius: 8px; background: transparent; color: var(--text-muted); cursor: pointer; transition: background var(--transition), color var(--transition); }
.switch-modal-close:hover { background: var(--hover-bg); color: var(--text-strong); }
.switch-form { display: flex; flex-direction: column; gap: 1rem; margin-top: 1.35rem; }
.switch-field { display: flex; flex-direction: column; gap: 0.4rem; }
.switch-field label { color: var(--text-strong); font-size: 12.5px; font-weight: 600; }
.switch-input-wrap { position: relative; display: flex; align-items: center; }
.switch-input-wrap > .bi:first-child { position: absolute; left: 0.8rem; color: var(--text-muted); pointer-events: none; }
.switch-input-wrap input { width: 100%; height: 42px; padding: 0 2.7rem; border: 1px solid var(--border); border-radius: 10px; background: var(--surface-2); color: var(--text-strong); font: inherit; font-size: 13px; outline: none; transition: border-color var(--transition), box-shadow var(--transition), background var(--transition); }
.switch-input-wrap input:focus { border-color: var(--primary); background: var(--surface); box-shadow: 0 0 0 3px var(--primary-soft); }
.switch-input-wrap input[aria-invalid='true'] { border-color: var(--danger); }
.password-toggle { position: absolute; right: 0.45rem; display: grid; place-items: center; width: 32px; height: 32px; border: 0; border-radius: 7px; background: transparent; color: var(--text-muted); cursor: pointer; }
.password-toggle:hover { background: var(--hover-bg); color: var(--primary); }
.switch-error { color: var(--danger-dark); font-size: 11.5px; }
.switch-form-error { margin-top: -0.35rem; padding: 0.55rem 0.65rem; border-radius: 8px; background: var(--danger-soft); }
.remember-device { display: inline-flex; align-items: center; gap: 0.5rem; color: var(--text-secondary); font-size: 12.5px; cursor: pointer; }
.remember-device input { width: 15px; height: 15px; accent-color: var(--primary); }
.switch-modal-actions { display: flex; justify-content: flex-end; gap: 0.65rem; padding-top: 0.25rem; }
.switch-modal-enter-active, .switch-modal-leave-active { transition: opacity 0.18s ease; }
.switch-modal-enter-active .switch-modal, .switch-modal-leave-active .switch-modal { transition: transform 0.18s ease, opacity 0.18s ease; }
.switch-modal-enter-from, .switch-modal-leave-to { opacity: 0; }
.switch-modal-enter-from .switch-modal, .switch-modal-leave-to .switch-modal { opacity: 0; transform: translateY(8px) scale(0.98); }

@media (max-width: 480px) {
  .switch-modal { padding: 1.25rem; }
  .switch-modal-actions { flex-direction: column-reverse; }
  .switch-modal-actions .btn { width: 100%; }
}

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
  .sub-dock-items { justify-content: flex-start; }
}

@media (max-width: 575.98px) {
  .shell-navbar { padding: 0 0.7rem; gap: 0.4rem; }
  .shell-content { padding: 0.75rem; }
  .sub-dock { bottom: 6px; width: calc(100vw - 0.75rem); min-height: 60px; }
  .sub-dock-item { min-width: 68px; min-height: 50px; }
  .sub-dock-scroll { width: 26px; }
  .nav-dropdown-panel { position: fixed; left: 0.75rem; right: 0.75rem; top: calc(var(--navbar-h) + 6px); min-width: 0; }
}
</style>
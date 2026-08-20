<template>
  <header class="fixed inset-x-0 top-0 z-50">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-medical-600 focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white">{{ t('public.skipToContent') }}</a>

    <div
      class="transition-all duration-300"
      :class="isScrolled
        ? 'border-b border-white/10 bg-medical-950/95 shadow-2xl shadow-black/40 backdrop-blur-xl'
        : 'border-b border-white/5 bg-medical-950/80 backdrop-blur-md'"
    >
      <div class="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <!-- Logo (matches footer brand) -->
        <RouterLink to="/" class="flex shrink-0 items-center gap-2.5" aria-label="SmartHospital home">
          <span class="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-teal-400 to-teal-600 text-white shadow-lg shadow-teal-600/25">
            <i class="bi bi-heart-pulse-fill text-lg" aria-hidden="true"></i>
          </span>
          <span class="hidden sm:block leading-tight">
            <span class="block font-display text-lg font-800 tracking-tight text-white"><span class="text-medical-300">Smart</span>Hospital</span>
            <span class="block text-[9px] font-bold uppercase tracking-[0.18em] text-medical-300/70">{{ t('public.brand.tagline') }}</span>
          </span>
        </RouterLink>

        <!-- Desktop navigation -->
        <nav class="hidden flex-1 items-center justify-center gap-0.5 px-4 lg:flex" aria-label="Primary">
          <!-- Single links -->
          <RouterLink
            v-for="item in singleNav"
            :key="item.label"
            :to="item.to"
            class="relative rounded-xl px-2.5 py-2 text-sm font-semibold text-ink-200 transition-colors duration-200 hover:bg-white/10 hover:text-white"
            :class="isActive(item.to) ? 'text-white' : ''"
            :aria-current="isActive(item.to) ? 'page' : undefined"
          >
            {{ t(item.label) }}
            <span v-if="isActive(item.to)" class="absolute inset-x-2.5 -bottom-px h-0.5 rounded-full bg-gradient-to-r from-teal-400 to-teal-600" aria-hidden="true"></span>
          </RouterLink>

          <!-- Dropdown groups -->
          <div
            v-for="group in dropdownNav"
            :key="group.label"
            ref="groupWraps"
            class="relative"
            @mouseenter="onGroupEnter(group)"
            @mouseleave="onGroupLeave(group)"
          >
            <button
              type="button"
              class="flex items-center gap-1 rounded-xl px-2.5 py-2 text-sm font-semibold transition-colors duration-200 hover:bg-white/10 hover:text-white"
              :class="groupActive(group) ? 'text-white' : 'text-ink-200'"
              :aria-expanded="openGroup === group.label"
              aria-haspopup="true"
              :aria-controls="`${group.id}-menu`"
              @click="toggleGroup(group)"
              @keydown.down.prevent="openAndFocusFirst(group)"
              @keydown.esc="closeGroup"
            >
              {{ t(group.label) }}
              <i class="bi text-[9px] transition-transform duration-200" :class="openGroup === group.label ? 'bi-chevron-up' : 'bi-chevron-down'" aria-hidden="true"></i>
            </button>

            <transition name="dropdown">
              <div v-if="openGroup === group.label" class="absolute left-0 top-full pt-2">
                <div
                  :id="`${group.id}-menu`"
                  role="menu"
                  class="w-64 overflow-hidden rounded-2xl border border-white/10 bg-medical-950/95 py-3 shadow-2xl shadow-black/50 backdrop-blur-xl"
                >
                  <p class="px-4 pb-1 pt-1 text-[10px] font-bold uppercase tracking-[0.16em] text-medical-300">{{ t(group.label) }}</p>
                  <div class="space-y-0.5 px-2 pb-1">
                    <RouterLink
                      v-for="(link, i) in group.children"
                      :key="link.label"
                      :ref="setGroupLinks(group.id)"
                      :to="link.to"
                      role="menuitem"
                      class="flex items-start gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors duration-150 hover:bg-white/10"
                      :class="isActive(link.to) ? 'bg-white/5' : ''"
                      @keydown.down.prevent="focusGroupItem(group, i + 1)"
                      @keydown.up.prevent="focusGroupItem(group, i - 1)"
                      @keydown.esc.prevent="closeGroup"
                      @click="closeGroup"
                    >
                      <span class="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/5 text-teal-400" aria-hidden="true">
                        <i class="bi text-sm" :class="link.icon"></i>
                      </span>
                      <span class="min-w-0">
                        <span class="block truncate font-semibold text-ink-100" :class="isActive(link.to) ? 'text-white' : ''">{{ t(link.label) }}</span>
                        <span v-if="link.desc" class="block truncate text-xs text-ink-400">{{ t(link.desc) }}</span>
                      </span>
                    </RouterLink>
                  </div>
                </div>
              </div>
            </transition>
          </div>
        </nav>

        <!-- Right controls -->
        <div class="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            class="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-ink-200 transition-colors duration-200 hover:border-teal-400/60 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
            :aria-expanded="searchOpen"
            aria-controls="search-panel"
            :aria-label="t('public.search.label')"
            @click="searchOpen = !searchOpen"
          >
            <i class="bi text-base" :class="searchOpen ? 'bi-x-lg' : 'bi-search'" aria-hidden="true"></i>
          </button>

          <ThemeToggle class="hidden sm:grid" />

          <LanguageSwitcher class="hidden sm:block" />

          <div ref="accountWrap" class="relative">
            <button
              type="button"
              class="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-ink-200 transition-colors duration-200 hover:border-teal-400/60 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
              :aria-expanded="accountOpen"
              aria-haspopup="true"
              aria-controls="account-menu"
              :aria-label="t('public.account.label')"
              @click="accountOpen = !accountOpen"
              @keydown.esc="accountOpen = false"
            >
              <span v-if="isAuthenticated" class="font-display text-sm font-800 text-teal-300">{{ userInitial }}</span>
              <i v-else class="bi bi-person" aria-hidden="true"></i>
            </button>
            <transition name="dropdown">
              <div v-if="accountOpen" class="absolute right-0 top-full pt-2">
                <div
                  id="account-menu"
                  role="menu"
                  class="w-48 overflow-hidden rounded-xl border border-white/10 bg-medical-950/95 py-1.5 shadow-2xl shadow-black/50 backdrop-blur-xl"
                >
                  <template v-if="isAuthenticated">
                    <div class="border-b border-white/10 px-4 py-2.5">
                      <p class="truncate text-sm font-bold text-white">{{ authStore.user?.name }}</p>
                      <p class="truncate text-xs text-ink-300">{{ authStore.user?.email }}</p>
                    </div>
                    <RouterLink
                      to="/book-appointment"
                      role="menuitem"
                      class="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-ink-200 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                      @click="accountOpen = false"
                    >
                      <i class="bi bi-calendar-plus text-teal-400" aria-hidden="true"></i>
                      {{ t('public.account.bookAppointment') }}
                    </RouterLink>
                    <RouterLink
                      to="/appointments"
                      role="menuitem"
                      class="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-ink-200 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                      @click="accountOpen = false"
                    >
                      <i class="bi bi-calendar-check text-teal-400" aria-hidden="true"></i>
                      {{ t('public.account.myAppointments') }}
                    </RouterLink>
                    <button
                      type="button"
                      role="menuitem"
                      class="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-ink-200 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                      @click="handleLogout"
                    >
                      <i class="bi bi-box-arrow-right text-red-400" aria-hidden="true"></i>
                      {{ t('public.account.logout') }}
                    </button>
                  </template>
                  <template v-else>
                    <RouterLink
                      to="/login"
                      role="menuitem"
                      class="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-ink-200 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                      @click="accountOpen = false"
                    >
                      <i class="bi bi-box-arrow-in-right text-teal-400" aria-hidden="true"></i>
                      {{ t('public.account.login') }}
                    </RouterLink>
                    <RouterLink
                      to="/register"
                      role="menuitem"
                      class="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm font-semibold text-ink-200 transition-colors duration-150 hover:bg-white/10 hover:text-white"
                      @click="accountOpen = false"
                    >
                      <i class="bi bi-person-plus text-teal-400" aria-hidden="true"></i>
                      {{ t('public.account.register') }}
                    </RouterLink>
                  </template>
                </div>
              </div>
            </transition>
          </div>

          <a
            href="tel:911"
            class="hidden items-center gap-1.5 rounded-full border border-red-400/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition-colors duration-200 hover:border-red-400/60 hover:bg-red-500/20 xl:inline-flex"
          >
            <span class="relative flex h-2 w-2 shrink-0" aria-hidden="true">
              <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
              <span class="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
            </span>
            {{ t('public.emergency') }}
          </a>

        </div>
      </div>

      <!-- Search panel -->
      <transition name="dropdown">
        <div v-if="searchOpen" id="search-panel" class="border-t border-white/10 bg-medical-950/95 px-4 py-3 backdrop-blur-xl sm:px-6 lg:px-8">
          <label class="relative mx-auto block max-w-2xl">
            <span class="sr-only">{{ t('public.search.aria') }}</span>
            <i class="bi bi-search absolute left-4 top-1/2 -translate-y-1/2 text-sm text-ink-400" aria-hidden="true"></i>
            <input
              ref="searchInput"
              v-model="searchQuery"
              type="search"
              :placeholder="t('public.search.placeholder')"
              class="w-full rounded-full border border-white/15 bg-white/5 py-3 pl-11 pr-12 text-sm text-white placeholder:text-ink-400 outline-none transition focus:border-teal-400 focus:bg-white/10 focus:ring-4 focus:ring-teal-400/15"
              @keydown.enter="submitSearch"
              @keydown.esc="searchOpen = false"
            />
            <button
              type="button"
              class="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-gradient-to-r from-teal-400 to-teal-600 px-4 py-1.5 text-xs font-bold text-white transition-colors hover:brightness-110"
              @click="submitSearch"
            >{{ t('public.search.submit') }}</button>
          </label>
        </div>
      </transition>

      <!-- Mobile menu -->
      <transition name="dropdown">
        <nav v-if="menuOpen" id="mobile-menu" class="max-h-[calc(100vh-4.5rem)] overflow-y-auto border-t border-white/10 bg-medical-950/95 backdrop-blur-xl" aria-label="Mobile">
          <div class="space-y-1 px-4 py-4 sm:px-6">
            <RouterLink
              v-for="item in singleNav"
              :key="item.label"
              :to="item.to"
              class="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-100 transition-colors hover:bg-white/10 hover:text-white"
              :class="isActive(item.to) ? 'bg-white/10 text-white' : ''"
              :aria-current="isActive(item.to) ? 'page' : undefined"
              @click="menuOpen = false"
            >{{ t(item.label) }}</RouterLink>

            <template v-for="group in dropdownNav" :key="group.label">
              <div class="rounded-xl">
                <p class="flex items-center gap-2 px-3 pb-1 pt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-medical-300">
                  <i class="bi text-xs" :class="group.icon" aria-hidden="true"></i>
                  {{ t(group.label) }}
                </p>
                <RouterLink
                  v-for="link in group.children"
                  :key="link.label"
                  :to="link.to"
                  class="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-100 transition-colors hover:bg-white/10 hover:text-white"
                  :class="isActive(link.to) ? 'bg-white/10 text-white' : ''"
                  @click="menuOpen = false"
                >
                  <i class="bi text-xs text-teal-400" :class="link.icon" aria-hidden="true"></i>
                  {{ t(link.label) }}
                </RouterLink>
              </div>
            </template>

            <RouterLink
              :to="contactNav.to"
              class="block rounded-xl px-3 py-2.5 text-sm font-semibold text-ink-100 transition-colors hover:bg-white/10 hover:text-white"
              :class="isActive(contactNav.to) ? 'bg-white/10 text-white' : ''"
              @click="menuOpen = false"
            >{{ t(contactNav.label) }}</RouterLink>

            <div class="mt-3 border-t border-white/10 pt-4">
              <a
                href="tel:911"
                class="flex items-center gap-2 rounded-xl border border-red-400/30 bg-red-500/10 px-3 py-3 text-sm font-semibold text-red-300"
              >
                <span class="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75"></span>
                  <span class="relative inline-flex h-2 w-2 rounded-full bg-red-500"></span>
                </span>
                {{ t('public.emergency') }}
              </a>
              <div class="mt-3 flex items-center gap-2">
                <LanguageSwitcher class="flex-1" />
              </div>
            </div>
          </div>
        </nav>
      </transition>
    </div>
  </header>
</template>

<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuthStore } from '../../../stores/authStore'
import LanguageSwitcher from '../../common/LanguageSwitcher.vue'
import ThemeToggle from '../../common/ThemeToggle.vue'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const isAuthenticated = computed(() => authStore.isAuthenticated)
const userInitial = computed(() => (authStore.user?.name || '?').charAt(0).toUpperCase())

const handleLogout = async () => {
  accountOpen.value = false
  await authStore.logout()
  router.push('/')
}

const isScrolled = ref(false)
const menuOpen = ref(false)
const searchOpen = ref(false)
const searchQuery = ref('')
const accountOpen = ref(false)
const openGroup = ref(null)

const accountWrap = ref(null)
const groupWraps = ref([])
const groupLinks = reactive({})
const searchInput = ref(null)

const singleNav = [
  { label: 'public.nav.home', to: '/' },
  { label: 'public.nav.about', to: '/about' },
]

const dropdownNav = [
  {
    label: 'public.nav.patientCare',
    id: 'patient',
    icon: 'bi-heart-pulse',
    children: [
      { label: 'public.nav.myAppointments', to: '/appointments', icon: 'bi-calendar-check', desc: 'public.nav.myAppointmentsDesc' },
      { label: 'public.nav.findDoctor', to: '/doctors', icon: 'bi-person-badge', desc: 'public.nav.findDoctorDesc' },
      { label: 'public.nav.doctorSchedule', to: '/doctor-schedule', icon: 'bi-clock-history', desc: 'public.nav.doctorScheduleDesc' },
      { label: 'public.nav.labServices', to: '/laboratory', icon: 'bi-droplet-half', desc: 'public.nav.labServicesDesc' },
    ],
  },
  {
    label: 'public.nav.services',
    id: 'services',
    icon: 'bi-clipboard-pulse',
    children: [
      { label: 'public.nav.ourServices', to: '/services', icon: 'bi-star', desc: 'public.nav.ourServicesDesc' },
      { label: 'public.nav.departments', to: '/departments', icon: 'bi-diagram-3', desc: 'public.nav.departmentsDesc' },
      { label: 'public.nav.onlinePharmacy', to: '/pharmacy', icon: 'bi-capsule', desc: 'public.nav.onlinePharmacyDesc' },
      { label: 'public.nav.insurance', to: '/insurance', icon: 'bi-shield-check', desc: 'public.nav.insuranceDesc' },
      { label: 'public.nav.emergency', to: '/emergency', icon: 'bi-ambulance', desc: 'public.nav.emergencyDesc' },
    ],
  },
  {
    label: 'public.nav.resources',
    id: 'resources',
    icon: 'bi-journal-text',
    children: [
      { label: 'public.nav.healthBlog', to: '/health-articles', icon: 'bi-newspaper', desc: 'public.nav.healthBlogDesc' },
      { label: 'public.nav.healthTips', to: '/health-tips', icon: 'bi-lightbulb', desc: 'public.nav.healthTipsDesc' },
      { label: 'public.nav.faqs', to: '/faqs', icon: 'bi-question-circle', desc: 'public.nav.faqsDesc' },
      { label: 'public.nav.location', to: '/location', icon: 'bi-geo-alt', desc: 'public.nav.locationDesc' },
    ],
  },
]

const contactNav = { label: 'public.nav.contact', to: '/contact' }

const isActive = (to) => {
  if (to === '/') return route.path === '/'
  return route.path === to || route.path.startsWith(`${to}/`)
}

const groupActive = (group) => group.children.some((link) => isActive(link.to))

const setGroupLinks = (id) => (el) => {
  if (el) {
    if (!groupLinks[id]) groupLinks[id] = []
    groupLinks[id].push(el)
  }
}

const toggleGroup = (group) => {
  openGroup.value = openGroup.value === group.label ? null : group.label
}

const onGroupEnter = (group) => {
  openGroup.value = group.label
}

const onGroupLeave = (group) => {
  if (openGroup.value === group.label) openGroup.value = null
}

const closeGroup = () => {
  openGroup.value = null
}

const focusGroupItem = (group, index) => {
  const links = groupLinks[group.id] || []
  if (links.length === 0) return
  const target = (index + links.length) % links.length
  links[target].focus()
}

const openAndFocusFirst = async (group) => {
  openGroup.value = group.label
  await nextTick()
  groupLinks[group.id]?.[0]?.focus()
}

const submitSearch = () => {
  const q = searchQuery.value.trim()
  searchOpen.value = false
  if (!q) return
  router.push({ path: '/doctors', query: { q } })
}

const onClickOutside = (event) => {
  const inGroup = groupWraps.value.some((el) => el && el.contains(event.target))
  if (!inGroup) openGroup.value = null
  if (accountWrap.value && !accountWrap.value.contains(event.target)) accountOpen.value = false
}

const onKeydown = (event) => {
  if (event.key === 'Escape') {
    menuOpen.value = false
    accountOpen.value = false
    openGroup.value = null
  }
}

const updateScrollState = () => {
  isScrolled.value = window.scrollY > 8
}

watch(searchOpen, async (open) => {
  if (open) {
    await nextTick()
    searchInput.value?.focus()
  }
})

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
    openGroup.value = null
    accountOpen.value = false
    searchOpen.value = false
  }
)

onMounted(() => {
  window.addEventListener('scroll', updateScrollState, { passive: true })
  document.addEventListener('click', onClickOutside)
  document.addEventListener('keydown', onKeydown)
  updateScrollState()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateScrollState)
  document.removeEventListener('click', onClickOutside)
  document.removeEventListener('keydown', onKeydown)
})
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
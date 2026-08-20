import { useAuthStore, getDashboardRouteForRole, normalizeRole } from '../stores/authStore'

export const PUBLIC_PATHS = [
  '/',
  '/home',
  '/about',
  '/doctors',
  '/doctors/:id',
  '/departments',
  '/departments/:id',
  '/services',
  '/services/:id',
  '/health-articles',
  '/health-articles/:id',
  '/contact',
  '/book-appointment',
  '/appointment-success',
  '/doctor-schedule',
  '/emergency',
  '/faqs',
  '/health-tips',
  '/insurance',
  '/laboratory',
  '/location',
  '/pharmacy',
  '/privacy-policy',
  '/terms-of-service',
  '/not-found',
]

export const GUEST_PATHS = ['/login', '/forgot-password', '/register', '/reset-password']

export const isPublicPath = (path) => {
  if (PUBLIC_PATHS.includes(path)) return true
  return PUBLIC_PATHS.some((p) => p.includes(':') && path.match(pathToRegex(p)))
}

const pathToRegex = (pattern) =>
  new RegExp('^' + pattern.replace(/:[^/]+/g, '[^/]+') + '$')

export const isGuestPath = (path) => GUEST_PATHS.includes(path)

export const allowedRouteForRole = (role, path) => {
  const normalized = normalizeRole(role)
  if (path.startsWith('/admin')) return ['admin', 'super-admin'].includes(normalized)
  if (path.startsWith('/super-admin')) return normalized === 'super-admin'
  if (path.startsWith('/doctor')) return normalized === 'doctor'
  if (path.startsWith('/nurse')) return normalized === 'nurse'
  if (path.startsWith('/pharmacy')) return ['pharmacy', 'admin', 'super-admin'].includes(normalized)
  if (path.startsWith('/laboratory')) return ['laboratory', 'admin', 'super-admin'].includes(normalized)
  if (path.startsWith('/billing')) return ['billing', 'admin', 'super-admin'].includes(normalized)
  if (path.startsWith('/receptionist')) return ['receptionist', 'admin', 'super-admin'].includes(normalized)
  if (path.startsWith('/patient')) return normalized === 'patient'
  if (path.startsWith('/reports')) return ['admin', 'super-admin'].includes(normalized)
  return true
}

export const createGuard = (router) => {
  router.beforeEach((to, _from, next) => {
    const auth = useAuthStore()
    const path = to.path

    if (isPublicPath(path)) {
      if (path === '/' && auth.isAuthenticated) {
        return next(getDashboardRouteForRole(auth.user?.role || 'admin'))
      }
      return next()
    }

    if (!auth.isAuthenticated && !isGuestPath(path)) {
      return next({ path: '/login', query: { redirect: to.fullPath } })
    }

    if (auth.isAuthenticated && isGuestPath(path)) {
      return next(getDashboardRouteForRole(auth.user?.role || 'admin'))
    }

    if (auth.isAuthenticated && !allowedRouteForRole(auth.user?.role, path)) {
      return next(getDashboardRouteForRole(auth.user?.role || 'admin'))
    }

    next()
  })
}
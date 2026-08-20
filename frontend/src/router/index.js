import { createRouter, createWebHistory } from 'vue-router'

import { useAuthStore, getDashboardRouteForRole, normalizeRole } from '../stores/authStore'

import AuthLayout from '../layouts/AuthLayout.vue'
import DashboardLayout from '../layouts/DashboardLayout.vue'
import PublicLayout from '../layouts/PublicLayout.vue'

import { publicPaths, publicRoutes } from './routes/publicRoutes'

// Auth
const Login = () => import('../views/auth/Login.vue')
const ForgotPassword = () => import('../views/auth/ForgotPassword.vue')
const Register = () => import('../views/auth/Register.vue')
const ResetPassword = () => import('../views/auth/ResetPassword.vue')

// Errors
const NotFound = () => import('../views/error/NotFound.vue')
const Unauthorized = () => import('../views/error/Unauthorized.vue')

// Admin
const AdminDashboard = () => import('../views/admin/Dashboard.vue')
const AdminPatients = () => import('../views/admin/Patients.vue')
const AdminDoctors = () => import('../views/admin/Doctors.vue')
const AdminDepartments = () => import('../views/admin/Departments.vue')
const AdminAppointments = () => import('../views/admin/Appointments.vue')
const AdminRecords = () => import('../views/admin/Records.vue')
const AdminPharmacy = () => import('../views/admin/Pharmacy.vue')
const AdminLaboratory = () => import('../views/admin/Laboratory.vue')
const AdminQueue = () => import('../views/admin/Queue.vue')
const AdminBilling = () => import('../views/admin/Billing.vue')
const AdminReports = () => import('../views/admin/Reports.vue')
const AdminNotifications = () => import('../views/admin/Notifications.vue')
const AdminUsers = () => import('../views/admin/Users.vue')
const AdminRoles = () => import('../views/admin/Roles.vue')
const AdminPermissions = () => import('../views/admin/Permissions.vue')
const AdminSettings = () => import('../views/admin/Settings.vue')
const AdminProfile = () => import('../views/admin/Profile.vue')

// Billing module
const BillingDashboard = () => import('../views/billing/Dashboard.vue')
const BillingInvoices = () => import('../views/billing/Invoices.vue')
const BillingPayments = () => import('../views/billing/Payments.vue')
const BillingReports = () => import('../views/billing/Reports.vue')

// Super admin
const SuperDashboard = () => import('../views/super-admin/Dashboard.vue')
const SuperUsers = () => import('../views/super-admin/Users.vue')
const SuperRoles = () => import('../views/super-admin/Roles.vue')
const SuperPermissions = () => import('../views/super-admin/Permissions.vue')
const SuperSystemSettings = () => import('../views/super-admin/SystemSettings.vue')
const SuperHospitalSettings = () => import('../views/super-admin/HospitalSettings.vue')
const SuperAuditLogs = () => import('../views/super-admin/AuditLogs.vue')
const SuperBackup = () => import('../views/super-admin/Backup.vue')
const SuperReports = () => import('../views/super-admin/Reports.vue')

// Doctor
const DoctorDashboard = () => import('../views/doctor/Dashboard.vue')
const DoctorAppointments = () => import('../views/doctor/Appointments.vue')
const DoctorDiagnosis = () => import('../views/doctor/Diagnosis.vue')
const DoctorPatients = () => import('../views/doctor/Patients.vue')
const DoctorMedicalRecords = () => import('../views/doctor/MedicalRecords.vue')
const DoctorPrescriptions = () => import('../views/doctor/Prescriptions.vue')

// Nurse
const NurseDashboard = () => import('../views/nurse/Dashboard.vue')
const NursePatients = () => import('../views/nurse/Patients.vue')
const NurseVitalSigns = () => import('../views/nurse/VitalSigns.vue')

// Patient
const PatientDashboard = () => import('../views/patient/Dashboard.vue')
const PatientAppointments = () => import('../views/patient/Appointments.vue')
const PatientBookAppointment = () => import('../views/patient/BookAppointment.vue')
const PatientBills = () => import('../views/patient/Bills.vue')
const PatientLabResults = () => import('../views/patient/LabResults.vue')
const PatientMedicalHistory = () => import('../views/patient/MedicalHistory.vue')
const PatientPrescriptions = () => import('../views/patient/Prescriptions.vue')
const PatientProfile = () => import('../views/patient/Profile.vue')
const PatientQueue = () => import('../views/patient/Queue.vue')

// Pharmacy
const PharmacyDashboard = () => import('../views/pharmacy/Dashboard.vue')
const PharmacyPOS = () => import('../views/pharmacy/POS.vue')
const PharmacyMedicines = () => import('../views/pharmacy/Medicines.vue')
const PharmacyCategories = () => import('../views/pharmacy/Categories.vue')
const PharmacySuppliers = () => import('../views/pharmacy/Suppliers.vue')
const PharmacyPrescriptions = () => import('../views/pharmacy/Prescriptions.vue')
const PharmacySales = () => import('../views/pharmacy/Sales.vue')
const PharmacyStock = () => import('../views/pharmacy/Stock.vue')
const PharmacyReports = () => import('../views/pharmacy/Reports.vue')

// Laboratory
const LaboratoryDashboard = () => import('../views/laboratory/Dashboard.vue')
const LaboratoryTests = () => import('../views/laboratory/Tests.vue')
const LaboratoryRequests = () => import('../views/laboratory/Requests.vue')
const LaboratoryResults = () => import('../views/laboratory/Results.vue')

// Receptionist
const ReceptionDashboard = () => import('../views/receptionist/Dashboard.vue')
const ReceptionAppointments = () => import('../views/receptionist/Appointments.vue')
const ReceptionPatientRegistration = () => import('../views/receptionist/PatientRegistration.vue')
const ReceptionQueue = () => import('../views/receptionist/Queue.vue')

const authPages = ['/login', '/forgot-password', '/register', '/reset-password']

const routes = [
  {
    path: '/dashboard',
    redirect: () => {
      const auth = useAuthStore()
      return getDashboardRouteForRole(auth.user?.role) || '/login'
    },
  },
  {
    path: '/',
    component: PublicLayout,
    meta: { publicSite: true },
    children: [
      ...publicRoutes,
      { path: 'login', component: AuthLayout, children: [{ path: '', name: 'login', component: Login }] },
      { path: 'forgot-password', component: AuthLayout, children: [{ path: '', name: 'forgot-password', component: ForgotPassword }] },
      { path: 'register', component: AuthLayout, children: [{ path: '', name: 'register', component: Register }] },
      { path: 'reset-password', component: AuthLayout, children: [{ path: '', name: 'reset-password', component: ResetPassword }] },
    ],
  },
  {
    path: '/admin',
    component: DashboardLayout,
    meta: { requiresAuth: true, roles: ['admin', 'super-admin'] },
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', name: 'admin-dashboard', component: AdminDashboard },
      { path: 'patients', name: 'admin-patients', component: AdminPatients },
      { path: 'doctors', name: 'admin-doctors', component: AdminDoctors },
      { path: 'departments', name: 'admin-departments', component: AdminDepartments },
      { path: 'appointments', name: 'admin-appointments', component: AdminAppointments },
      { path: 'records', name: 'admin-records', component: AdminRecords },
      { path: 'pharmacy', name: 'admin-pharmacy', component: AdminPharmacy },
      { path: 'laboratory', name: 'admin-laboratory', component: AdminLaboratory },
      { path: 'queue', name: 'admin-queue', component: AdminQueue },
      { path: 'billing', name: 'admin-billing', component: AdminBilling },
      { path: 'billing/dashboard', name: 'billing-dashboard', component: BillingDashboard },
      { path: 'billing/invoices', name: 'billing-invoices', component: BillingInvoices },
      { path: 'billing/payments', name: 'billing-payments', component: BillingPayments },
      { path: 'billing/reports', name: 'billing-reports', component: BillingReports },
      { path: 'reports', name: 'admin-reports', component: AdminReports },
      { path: 'notifications', name: 'admin-notifications', component: AdminNotifications },
      { path: 'users', name: 'admin-users', component: AdminUsers },
      { path: 'roles', name: 'admin-roles', component: AdminRoles },
      { path: 'permissions', name: 'admin-permissions', component: AdminPermissions },
      { path: 'settings', name: 'admin-settings', component: AdminSettings },
      { path: 'profile', name: 'admin-profile', component: AdminProfile },
    ],
  },
  {
    path: '/super-admin',
    component: DashboardLayout,
    meta: { requiresAuth: true, roles: ['super-admin'] },
    children: [
      { path: '', redirect: '/super-admin/dashboard' },
      { path: 'dashboard', name: 'super-admin-dashboard', component: SuperDashboard },
      { path: 'users', name: 'super-admin-users', component: SuperUsers },
      { path: 'roles', name: 'super-admin-roles', component: SuperRoles },
      { path: 'permissions', name: 'super-admin-permissions', component: SuperPermissions },
      { path: 'system-settings', name: 'super-admin-system-settings', component: SuperSystemSettings },
      { path: 'hospital-settings', name: 'super-admin-hospital-settings', component: SuperHospitalSettings },
      { path: 'audit-logs', name: 'super-admin-audit-logs', component: SuperAuditLogs },
      { path: 'backup', name: 'super-admin-backup', component: SuperBackup },
      { path: 'reports', name: 'super-admin-reports', component: SuperReports },
    ],
  },
  {
    path: '/doctor',
    component: DashboardLayout,
    meta: { requiresAuth: true, roles: ['doctor'] },
    children: [
      { path: '', redirect: '/doctor/dashboard' },
      { path: 'dashboard', name: 'doctor-dashboard', component: DoctorDashboard },
      { path: 'appointments', name: 'doctor-appointments', component: DoctorAppointments },
      { path: 'patients', name: 'doctor-patients', component: DoctorPatients },
      { path: 'diagnosis', name: 'doctor-diagnosis', component: DoctorDiagnosis },
      { path: 'records', name: 'doctor-records', component: DoctorMedicalRecords },
      { path: 'prescriptions', name: 'doctor-prescriptions', component: DoctorPrescriptions },
    ],
  },
  {
    path: '/nurse',
    component: DashboardLayout,
    meta: { requiresAuth: true, roles: ['nurse'] },
    children: [
      { path: '', redirect: '/nurse/dashboard' },
      { path: 'dashboard', name: 'nurse-dashboard', component: NurseDashboard },
      { path: 'patients', name: 'nurse-patients', component: NursePatients },
      { path: 'vital-signs', name: 'nurse-vital-signs', component: NurseVitalSigns },
    ],
  },
  {
    path: '/patient',
    component: DashboardLayout,
    meta: { requiresAuth: true, roles: ['patient'] },
    children: [
      { path: '', redirect: '/patient/dashboard' },
      { path: 'dashboard', name: 'patient-dashboard', component: PatientDashboard },
      { path: 'appointments', name: 'patient-appointments', component: PatientAppointments },
      { path: 'book-appointment', name: 'patient-book-appointment', component: PatientBookAppointment },
      { path: 'bills', name: 'patient-bills', component: PatientBills },
      { path: 'lab-results', name: 'patient-lab-results', component: PatientLabResults },
      { path: 'history', name: 'patient-history', component: PatientMedicalHistory },
      { path: 'prescriptions', name: 'patient-prescriptions', component: PatientPrescriptions },
      { path: 'profile', name: 'patient-profile', component: PatientProfile },
      { path: 'queue', name: 'patient-queue', component: PatientQueue },
    ],
  },
  {
    path: '/pharmacy',
    component: DashboardLayout,
    meta: { requiresAuth: true, roles: ['pharmacy', 'admin', 'super-admin'] },
    children: [
      { path: '', redirect: '/pharmacy/dashboard' },
      { path: 'dashboard', name: 'pharmacy-dashboard', component: PharmacyDashboard },
      { path: 'pos', name: 'pharmacy-pos', component: PharmacyPOS },
      { path: 'medicines', name: 'pharmacy-medicines', component: PharmacyMedicines },
      { path: 'categories', name: 'pharmacy-categories', component: PharmacyCategories },
      { path: 'suppliers', name: 'pharmacy-suppliers', component: PharmacySuppliers },
      { path: 'prescriptions', name: 'pharmacy-prescriptions', component: PharmacyPrescriptions },
      { path: 'sales', name: 'pharmacy-sales', component: PharmacySales },
      { path: 'stock', name: 'pharmacy-stock', component: PharmacyStock },
      { path: 'reports', name: 'pharmacy-reports', component: PharmacyReports },
    ],
  },
  {
    path: '/laboratory',
    component: DashboardLayout,
    meta: { requiresAuth: true, roles: ['lab-technician', 'admin', 'super-admin'] },
    children: [
      { path: '', redirect: '/laboratory/dashboard' },
      { path: 'dashboard', name: 'laboratory-dashboard', component: LaboratoryDashboard },
      { path: 'tests', name: 'laboratory-tests', component: LaboratoryTests },
      { path: 'requests', name: 'laboratory-requests', component: LaboratoryRequests },
      { path: 'results', name: 'laboratory-results', component: LaboratoryResults },
    ],
  },
  {
    path: '/receptionist',
    component: DashboardLayout,
    meta: { requiresAuth: true, roles: ['receptionist', 'admin', 'super-admin'] },
    children: [
      { path: '', redirect: '/receptionist/dashboard' },
      { path: 'dashboard', name: 'receptionist-dashboard', component: ReceptionDashboard },
      { path: 'appointments', name: 'receptionist-appointments', component: ReceptionAppointments },
      { path: 'patient-registration', name: 'receptionist-patient-registration', component: ReceptionPatientRegistration },
      { path: 'queue', name: 'receptionist-queue', component: ReceptionQueue },
    ],
  },
  { path: '/unauthorized', name: 'unauthorized', component: Unauthorized },
  { path: '/:pathMatch(.*)*', name: 'not-found', component: NotFound },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to) => {
  const auth = useAuthStore()
  const isAuthPage = authPages.includes(to.path)
  const isPublicPage =
    publicPaths.includes(to.path) ||
    to.matched.some((record) => record.meta.publicSite) ||
    to.path === '/unauthorized'

  // Authenticated users must not see auth pages.
  if (auth.isAuthenticated && isAuthPage) {
    const redirect = typeof to.query.redirect === 'string' && to.query.redirect.startsWith('/') ? to.query.redirect : ''
    if (redirect && !redirect.startsWith('//')) {
      return redirect
    }
    return getDashboardRouteForRole(auth.user?.role) || '/login'
  }

  // Protected area without a session.
  if (to.meta.requiresAuth && !auth.isAuthenticated) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }

  // Non-public, non-auth page without a session.
  if (!auth.isAuthenticated && !isPublicPage && !isAuthPage) {
    return '/login'
  }

  // Role check — UI-level guard only; the backend enforces authorization.
  if (auth.isAuthenticated && to.meta.roles) {
    const role = normalizeRole(auth.user?.role)
    const allowed = role === 'super-admin' || to.meta.roles.includes(role)
    if (!allowed) {
      return '/unauthorized'
    }
  }

  return true
})

export default router
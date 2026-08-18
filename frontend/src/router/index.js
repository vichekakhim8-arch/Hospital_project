import { createRouter, createWebHistory } from 'vue-router'

import AuthLayout from '../layouts/AuthLayout.vue'
import DashboardLayout from '../layouts/DashboardLayout.vue'

import Login from '../views/auth/Login.vue'
import ForgotPassword from '../views/auth/ForgotPassword.vue'
import Register from '../views/auth/Register.vue'
import ResetPassword from '../views/auth/ResetPassword.vue'

import Dashboard from '../views/admin/Dashboard.vue'
import Patients from '../views/admin/Patients.vue'
import Doctors from '../views/admin/Doctors.vue'
import Departments from '../views/admin/Departments.vue'
import Appointments from '../views/admin/Appointments.vue'
import Records from '../views/admin/Records.vue'
import Pharmacy from '../views/admin/Pharmacy.vue'
import Laboratory from '../views/admin/Laboratory.vue'
import Queue from '../views/admin/Queue.vue'
import Billing from '../views/admin/Billing.vue'
import BillingDashboard from '../views/billing/Dashboard.vue'
import BillingInvoices from '../views/billing/Invoices.vue'
import BillingPayments from '../views/billing/Payments.vue'
import BillingReports from '../views/billing/Reports.vue'
import Reports from '../views/admin/Reports.vue'
import Notifications from '../views/admin/Notifications.vue'
import Users from '../views/admin/Users.vue'
import Roles from '../views/admin/Roles.vue'
import Permissions from '../views/admin/Permissions.vue'
import Settings from '../views/admin/Settings.vue'
import Profile from '../views/admin/Profile.vue'

import SuperDashboard from '../views/super-admin/Dashboard.vue'
import SuperUsers from '../views/super-admin/Users.vue'
import SuperRoles from '../views/super-admin/Roles.vue'
import SuperPermissions from '../views/super-admin/Permissions.vue'
import SuperSystemSettings from '../views/super-admin/SystemSettings.vue'
import SuperHospitalSettings from '../views/super-admin/HospitalSettings.vue'
import SuperAuditLogs from '../views/super-admin/AuditLogs.vue'
import SuperBackup from '../views/super-admin/Backup.vue'
import SuperReports from '../views/super-admin/Reports.vue'

import PharmacyDashboard from '../views/pharmacy/Dashboard.vue'
import PharmacyPOS from '../views/pharmacy/POS.vue'
import PharmacyMedicines from '../views/pharmacy/Medicines.vue'
import PharmacyCategories from '../views/pharmacy/Categories.vue'
import PharmacySuppliers from '../views/pharmacy/Suppliers.vue'
import PharmacyPrescriptions from '../views/pharmacy/Prescriptions.vue'
import PharmacySales from '../views/pharmacy/Sales.vue'
import PharmacyStock from '../views/pharmacy/Stock.vue'
import PharmacyReports from '../views/pharmacy/Reports.vue'

import ReceptionDashboard from '../views/receptionist/Dashboard.vue'
import ReceptionAppointments from '../views/receptionist/Appointments.vue'
import ReceptionPatientRegistration from '../views/receptionist/PatientRegistration.vue'
import ReceptionQueue from '../views/receptionist/Queue.vue'

const routes = [
  {
    path: '/',
    component: AuthLayout,
    children: [
      { path: '', redirect: '/login' },
      { path: 'login', name: 'login', component: Login },
      { path: 'forgot-password', name: 'forgot-password', component: ForgotPassword },
      { path: 'register', name: 'register', component: Register },
      { path: 'reset-password', name: 'reset-password', component: ResetPassword },
    ],
  },
  {
    path: '/admin',
    component: DashboardLayout,
    children: [
      { path: '', redirect: '/admin/dashboard' },
      { path: 'dashboard', name: 'admin-dashboard', component: Dashboard },
      { path: 'patients', name: 'admin-patients', component: Patients },
      { path: 'doctors', name: 'admin-doctors', component: Doctors },
      { path: 'departments', name: 'admin-departments', component: Departments },
      { path: 'appointments', name: 'admin-appointments', component: Appointments },
      { path: 'records', name: 'admin-records', component: Records },
      { path: 'pharmacy', name: 'admin-pharmacy', component: Pharmacy },
      { path: 'laboratory', name: 'admin-laboratory', component: Laboratory },
      { path: 'queue', name: 'admin-queue', component: Queue },
      { path: 'billing', name: 'admin-billing', component: Billing },
      { path: 'billing/dashboard', name: 'billing-dashboard', component: BillingDashboard },
      { path: 'billing/invoices', name: 'billing-invoices', component: BillingInvoices },
      { path: 'billing/payments', name: 'billing-payments', component: BillingPayments },
      { path: 'billing/reports', name: 'billing-reports', component: BillingReports },
      { path: 'reports', name: 'admin-reports', component: Reports },
      { path: 'notifications', name: 'admin-notifications', component: Notifications },
      { path: 'users', name: 'admin-users', component: Users },
      { path: 'roles', name: 'admin-roles', component: Roles },
      { path: 'permissions', name: 'admin-permissions', component: Permissions },
      { path: 'settings', name: 'admin-settings', component: Settings },
      { path: 'profile', name: 'admin-profile', component: Profile },
    ],
  },
  {
    path: '/super-admin',
    component: DashboardLayout,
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
    path: '/pharmacy',
    component: DashboardLayout,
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
    path: '/receptionist',
    component: DashboardLayout,
    children: [
      { path: '', redirect: '/receptionist/dashboard' },
      { path: 'dashboard', name: 'receptionist-dashboard', component: ReceptionDashboard },
      { path: 'appointments', name: 'receptionist-appointments', component: ReceptionAppointments },
      { path: 'patient-registration', name: 'receptionist-patient-registration', component: ReceptionPatientRegistration },
      { path: 'queue', name: 'receptionist-queue', component: ReceptionQueue },
    ],
  },
  { path: '/:pathMatch(.*)*', redirect: '/admin/dashboard' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router

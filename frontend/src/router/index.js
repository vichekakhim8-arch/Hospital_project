import { createRouter, createWebHistory } from 'vue-router'

import { createGuard } from './guards'

import AuthLayout from '../layouts/AuthLayout.vue'
import DashboardLayout from '../layouts/DashboardLayout.vue'
import PublicLayout from '../layouts/PublicLayout.vue'

// Auth
const Login = () => import('../views/auth/Login.vue')
const ForgotPassword = () => import('../views/auth/ForgotPassword.vue')
const Register = () => import('../views/auth/Register.vue')
const ResetPassword = () => import('../views/auth/ResetPassword.vue')

// Public website
const PublicHome = () => import('../views/public/Home.vue')
const PublicAbout = () => import('../views/public/About.vue')
const PublicDoctors = () => import('../views/public/Doctors.vue')
const PublicDoctorDetails = () => import('../views/public/DoctorDetails.vue')
const PublicDepartments = () => import('../views/public/Departments.vue')
const PublicDepartmentDetails = () => import('../views/public/DepartmentDetails.vue')
const PublicServices = () => import('../views/public/Services.vue')
const PublicServiceDetails = () => import('../views/public/ServiceDetails.vue')
const PublicHealthArticles = () => import('../views/public/HealthArticles.vue')
const PublicHealthArticleDetails = () => import('../views/public/HealthArticleDetails.vue')
const PublicContact = () => import('../views/public/Contact.vue')
const PublicBookAppointment = () => import('../views/public/BookAppointment.vue')
const PublicAppointmentSuccess = () => import('../views/public/AppointmentSuccess.vue')
const PublicDoctorSchedule = () => import('../views/public/DoctorSchedule.vue')
const PublicEmergency = () => import('../views/public/Emergency.vue')
const PublicFAQs = () => import('../views/public/FAQs.vue')
const PublicHealthTips = () => import('../views/public/HealthTips.vue')
const PublicInsurance = () => import('../views/public/Insurance.vue')
const PublicLaboratory = () => import('../views/public/Laboratory.vue')
const PublicLocation = () => import('../views/public/Location.vue')
const PublicPharmacy = () => import('../views/public/Pharmacy.vue')
const PublicPrivacyPolicy = () => import('../views/public/PrivacyPolicy.vue')
const PublicTermsOfService = () => import('../views/public/TermsOfService.vue')
const PublicNotFound = () => import('../views/public/NotFound.vue')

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

// Receptionist
const ReceptionDashboard = () => import('../views/receptionist/Dashboard.vue')
const ReceptionAppointments = () => import('../views/receptionist/Appointments.vue')
const ReceptionPatientRegistration = () => import('../views/receptionist/PatientRegistration.vue')
const ReceptionQueue = () => import('../views/receptionist/Queue.vue')

// Laboratory module
const LaboratoryDashboard = () => import('../views/laboratory/Dashboard.vue')
const LaboratoryTests = () => import('../views/laboratory/Tests.vue')
const LaboratoryRequests = () => import('../views/laboratory/Requests.vue')
const LaboratoryResults = () => import('../views/laboratory/Results.vue')

// Billing module
const BillingModuleDashboard = () => import('../views/billing/Dashboard.vue')
const BillingModuleInvoices = () => import('../views/billing/Invoices.vue')
const BillingModulePayments = () => import('../views/billing/Payments.vue')
const BillingModuleReports = () => import('../views/billing/Reports.vue')

// Reports module
const ReportsDashboard = () => import('../views/reports/Dashboard.vue')
const ReportsPatients = () => import('../views/reports/PatientReports.vue')
const ReportsPharmacy = () => import('../views/reports/PharmacyReports.vue')
const ReportsMedical = () => import('../views/reports/MedicalReports.vue')

const publicPages = ['/login', '/forgot-password', '/register', '/reset-password']

const routes = [
  {
    path: '/',
    component: PublicLayout,
    children: [
      { path: '', redirect: '/home' },
      { path: 'home', name: 'public-home', component: PublicHome },
      { path: 'about', name: 'public-about', component: PublicAbout },
      { path: 'doctors', name: 'public-doctors', component: PublicDoctors },
      { path: 'doctors/:id', name: 'public-doctor-details', component: PublicDoctorDetails },
      { path: 'departments', name: 'public-departments', component: PublicDepartments },
      { path: 'departments/:id', name: 'public-department-details', component: PublicDepartmentDetails },
      { path: 'services', name: 'public-services', component: PublicServices },
      { path: 'services/:id', name: 'public-service-details', component: PublicServiceDetails },
      { path: 'health-articles', name: 'public-health-articles', component: PublicHealthArticles },
      { path: 'health-articles/:id', name: 'public-health-article-details', component: PublicHealthArticleDetails },
      { path: 'contact', name: 'public-contact', component: PublicContact },
      { path: 'book-appointment', name: 'public-book-appointment', component: PublicBookAppointment },
      { path: 'appointment-success', name: 'public-appointment-success', component: PublicAppointmentSuccess },
      { path: 'doctor-schedule', name: 'public-doctor-schedule', component: PublicDoctorSchedule },
      { path: 'emergency', name: 'public-emergency', component: PublicEmergency },
      { path: 'faqs', name: 'public-faqs', component: PublicFAQs },
      { path: 'health-tips', name: 'public-health-tips', component: PublicHealthTips },
      { path: 'insurance', name: 'public-insurance', component: PublicInsurance },
      { path: 'laboratory', name: 'public-laboratory', component: PublicLaboratory },
      { path: 'location', name: 'public-location', component: PublicLocation },
      { path: 'pharmacy', name: 'public-pharmacy', component: PublicPharmacy },
      { path: 'privacy-policy', name: 'public-privacy-policy', component: PublicPrivacyPolicy },
      { path: 'terms-of-service', name: 'public-terms-of-service', component: PublicTermsOfService },
      { path: 'not-found', name: 'public-not-found', component: PublicNotFound },
    ],
  },
  {
    path: '/',
    component: AuthLayout,
    children: [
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
    path: '/laboratory',
    component: DashboardLayout,
    children: [
      { path: '', redirect: '/laboratory/dashboard' },
      { path: 'dashboard', name: 'laboratory-dashboard', component: LaboratoryDashboard },
      { path: 'tests', name: 'laboratory-tests', component: LaboratoryTests },
      { path: 'requests', name: 'laboratory-requests', component: LaboratoryRequests },
      { path: 'results', name: 'laboratory-results', component: LaboratoryResults },
    ],
  },
  {
    path: '/billing',
    component: DashboardLayout,
    children: [
      { path: '', redirect: '/billing/dashboard' },
      { path: 'dashboard', name: 'billing-module-dashboard', component: BillingModuleDashboard },
      { path: 'invoices', name: 'billing-module-invoices', component: BillingModuleInvoices },
      { path: 'payments', name: 'billing-module-payments', component: BillingModulePayments },
      { path: 'reports', name: 'billing-module-reports', component: BillingModuleReports },
    ],
  },
  {
    path: '/reports',
    component: DashboardLayout,
    children: [
      { path: '', redirect: '/reports/dashboard' },
      { path: 'dashboard', name: 'reports-dashboard', component: ReportsDashboard },
      { path: 'patients', name: 'reports-patients', component: ReportsPatients },
      { path: 'pharmacy', name: 'reports-pharmacy', component: ReportsPharmacy },
      { path: 'medical', name: 'reports-medical', component: ReportsMedical },
    ],
  },
  {
    path: '/super-admin',
    alias: ['/supperadmin'],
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
    path: '/doctor',
    component: DashboardLayout,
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
  { path: '/:pathMatch(.*)*', redirect: '/not-found' },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

createGuard(router)

export default router
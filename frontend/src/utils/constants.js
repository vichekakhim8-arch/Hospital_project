export const API_ROUTES = {
  login: '/login',
  register: '/register',
  logout: '/logout',
  user: '/user',
  users: '/users',
  patients: '/patients',
  doctors: '/doctors',
  departments: '/departments',
  appointments: '/appointments',
  queue: '/queue',
  prescriptions: '/prescriptions',
  'medical-records': '/medical-records',
  notifications: '/notifications',
  pharmacy: '/pharmacy',
  laboratory: '/laboratory',
  billing: '/billing',
  reports: '/reports',
}

/**
 * Roles accepted by the backend UserController (admin can assign all of these;
 * super-admin can additionally assign the super-admin role).
 */
export const USER_ROLES = [
  { value: 'admin', label: 'Administrator' },
  { value: 'doctor', label: 'Doctor' },
  { value: 'nurse', label: 'Nurse' },
  { value: 'pharmacy', label: 'Pharmacist' },
  { value: 'receptionist', label: 'Receptionist' },
  { value: 'lab-technician', label: 'Laboratory Technician' },
  { value: 'patient', label: 'Patient' },
]

export const SUPER_ADMIN_ROLES = ['super-admin', 'super admin', 'superadmin']

export const ROLE_LABELS = {
  'super-admin': 'Super Admin',
  admin: 'Administrator',
  doctor: 'Doctor',
  nurse: 'Nurse',
  pharmacy: 'Pharmacist',
  receptionist: 'Receptionist',
  'lab-technician': 'Lab Technician',
  patient: 'Patient',
}

export const APPOINTMENT_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled']

export const PAYMENT_STATUSES = ['unpaid', 'paid', 'overdue', 'refunded']

export const DEFAULT_AVATAR = 'https://ui-avatars.com/api/?name=Hospital+User&background=2a7de1&color=fff&size=80'

export const NAVIGATION = {
  admin: '/admin/dashboard',
  pharmacy: '/pharmacy/dashboard',
  receptionist: '/receptionist/dashboard',
  login: '/login',
}

/** Page size used by client-side pagination until the API paginates. */
export const PAGE_SIZE = 10
export const STATUS_KEYS = {
  Confirmed: 'confirmed',
  Pending: 'pending',
  Completed: 'completed',
  Cancelled: 'cancelled',
  Paid: 'paid',
  Overdue: 'overdue',
  Ready: 'ready',
  'In Progress': 'inProgress',
  Active: 'active',
  Admitted: 'admitted',
  Discharged: 'discharged',
  'On Duty': 'onDuty',
  'On Leave': 'onLeave',
  Offline: 'offline',
  Low: 'low',
  'In Stock': 'inStock',
  Waiting: 'waiting',
  'In Consultation': 'inConsultation',
  Served: 'served',
}

export const ROLE_KEYS = {
  'Super Admin': 'superAdmin',
  Admin: 'admin',
  Administrator: 'administrator',
  Doctor: 'doctor',
  Nurse: 'nurse',
  Pharmacy: 'pharmacy',
  Receptionist: 'receptionist',
  Patient: 'patient',
  Lab: 'lab',
  'Lab Technician': 'labTechnician',
  'Billing Officer': 'billingOfficer',
}

export const TYPE_KEYS = {
  Consultation: 'consultation',
  Emergency: 'emergency',
  Surgery: 'surgery',
}

export const statusKey = (s) => STATUS_KEYS[s] || (s ? s.toLowerCase() : '')
export const roleKey = (r) => ROLE_KEYS[r] || (r ? r.toLowerCase() : '')
export const typeKey = (t) => TYPE_KEYS[t] || (t ? t.toLowerCase() : '')
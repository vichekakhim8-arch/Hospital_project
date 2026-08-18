import { reactive } from 'vue'

export const currency = (n) =>
  '$' + Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

export const today = () => new Date().toISOString().slice(0, 10)

const patients = [
  { id: 1, name: 'James Wilson', gender: 'Male', age: 42, phone: '+1 555 0142', email: 'j.wilson@mail.com', blood: 'O+', registered: '2026-03-12', status: 'active' },
  { id: 2, name: 'Maria Garcia', gender: 'Female', age: 29, phone: '+1 555 0188', email: 'm.garcia@mail.com', blood: 'A+', registered: '2026-04-02', status: 'active' },
  { id: 3, name: 'Liam Chen', gender: 'Male', age: 8, phone: '+1 555 0177', email: 'chen.family@mail.com', blood: 'B-', registered: '2026-05-20', status: 'active' },
  { id: 4, name: 'Ava Thompson', gender: 'Female', age: 35, phone: '+1 555 0123', email: 'ava.t@mail.com', blood: 'AB+', registered: '2026-06-11', status: 'inactive' },
  { id: 5, name: 'Noah Patel', gender: 'Male', age: 51, phone: '+1 555 0199', email: 'noah.p@mail.com', blood: 'O-', registered: '2026-07-03', status: 'active' },
  { id: 6, name: 'Sophia Rossi', gender: 'Female', age: 23, phone: '+1 555 0101', email: 's.rossi@mail.com', blood: 'A-', registered: '2026-07-28', status: 'active' },
]

const doctors = [
  { id: 1, name: 'Dr. Sarah Lee', dept: 'Cardiology' },
  { id: 2, name: 'Dr. Paul Kim', dept: 'Pediatrics' },
  { id: 3, name: 'Dr. Omar Said', dept: 'Orthopedics' },
  { id: 4, name: 'Dr. Nina Rao', dept: 'Dermatology' },
]

let apptSeq = 540
const appointments = [
  { id: 'A-540', patient: 'James Wilson', doctor: 'Dr. Sarah Lee', dept: 'Cardiology', time: '09:00', date: today(), status: 'checked-in', type: 'Consultation' },
  { id: 'A-541', patient: 'Maria Garcia', doctor: 'Dr. Paul Kim', dept: 'Pediatrics', time: '09:30', date: today(), status: 'waiting', type: 'Follow-up' },
  { id: 'A-542', patient: 'Liam Chen', doctor: 'Dr. Paul Kim', dept: 'Pediatrics', time: '10:00', date: today(), status: 'scheduled', type: 'Consultation' },
  { id: 'A-543', patient: 'Ava Thompson', doctor: 'Dr. Omar Said', dept: 'Orthopedics', time: '10:30', date: today(), status: 'scheduled', type: 'X-Ray' },
  { id: 'A-544', patient: 'Noah Patel', doctor: 'Dr. Sarah Lee', dept: 'Cardiology', time: '11:00', date: today(), status: 'scheduled', type: 'Consultation' },
  { id: 'A-545', patient: 'Sophia Rossi', doctor: 'Dr. Nina Rao', dept: 'Dermatology', time: '11:30', date: today(), status: 'scheduled', type: 'Check-up' },
  { id: 'A-546', patient: 'James Wilson', doctor: 'Dr. Sarah Lee', dept: 'Cardiology', time: '14:00', date: today(), status: 'completed', type: 'Consultation' },
]

let queueSeq = 28
const queue = [
  { id: 'Q-25', patient: 'Maria Garcia', doctor: 'Dr. Paul Kim', reason: 'Fever', token: 25, status: 'in-consultation', waited: 4 },
  { id: 'Q-26', patient: 'Liam Chen', doctor: 'Dr. Paul Kim', reason: 'Routine', token: 26, status: 'waiting', waited: 12 },
  { id: 'Q-27', patient: 'Ava Thompson', doctor: 'Dr. Omar Said', reason: 'Knee pain', token: 27, status: 'waiting', waited: 7 },
  { id: 'Q-28', patient: 'Noah Patel', doctor: 'Dr. Sarah Lee', reason: 'Check-up', token: 28, status: 'waiting', waited: 2 },
]

export const reception = reactive({
  patients,
  doctors,
  appointments,
  queue,
  apptSeq,
  queueSeq,
})

export const docName = (n) => doctors.find((d) => d.name === n) || { name: n, dept: '' }
export const patientName = (id) => patients.find((p) => p.id === id)?.name || ''

export const statusBadge = (s) =>
  ({
    scheduled: 'badge-info',
    waiting: 'badge-warning',
    'checked-in': 'badge-primary',
    'in-consultation': 'badge-purple',
    completed: 'badge-success',
    cancelled: 'badge-danger',
  }[s] || 'badge-muted')

export const statusLabel = (s) =>
  ({
    scheduled: 'Scheduled',
    waiting: 'Waiting',
    'checked-in': 'Checked in',
    'in-consultation': 'In consultation',
    completed: 'Completed',
    cancelled: 'Cancelled',
  }[s] || s)

export function addPatient(p) {
  const id = Math.max(0, ...patients.map((x) => x.id)) + 1
  const rec = { id, registered: today(), status: 'active', ...p }
  reception.patients.unshift(rec)
  return rec
}

export function addAppointment(a) {
  const id = 'A-' + ++reception.apptSeq
  const rec = { id, date: today(), status: 'scheduled', ...a }
  reception.appointments.unshift(rec)
  return rec
}

export function nextToken() {
  return ++reception.queueSeq
}

export function addToQueue(q) {
  const token = nextToken()
  const rec = { id: 'Q-' + token, token, status: 'waiting', waited: 0, ...q }
  reception.queue.push(rec)
  return rec
}

export function callNext() {
  const next = reception.queue.find((q) => q.status === 'waiting')
  if (next) {
    next.status = 'in-consultation'
    return next
  }
  return null
}

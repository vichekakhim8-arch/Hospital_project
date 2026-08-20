export const departments = [
  { id: 1, name: 'Emergency & Trauma', icon: 'bi bi-activity', color: 'bg-red-100 text-red-600', blurb: '24/7 urgent care with rapid triage and trauma teams.', capacity: 'Open 24/7' },
  { id: 2, name: 'Cardiology', icon: 'bi bi-heart-pulse', color: 'bg-medical-100 text-medical-700', blurb: 'Heart diagnostics, interventional procedures and rehab.', capacity: '160 patients/day' },
  { id: 3, name: 'Neurology', icon: 'bi bi-braces', color: 'bg-violet-100 text-violet-700', blurb: 'Stroke care, epilepsy and advanced neuro diagnostics.', capacity: '90 patients/day' },
  { id: 4, name: 'Pediatrics', icon: 'bi bi-emoji-smile', color: 'bg-amber-100 text-amber-700', blurb: 'Gentle, family-centred care for newborns to teens.', capacity: '120 patients/day' },
  { id: 5, name: 'Orthopedics', icon: 'bi bi-person-wheelchair', color: 'bg-teal-100 text-teal-700', blurb: 'Joint replacement, sports injuries and spine care.', capacity: '85 patients/day' },
  { id: 6, name: 'Dermatology', icon: 'bi bi-clipboard-pulse', color: 'bg-pink-100 text-pink-700', blurb: 'Skin, hair and nail care with modern laser therapy.', capacity: '70 patients/day' },
  { id: 7, name: 'Gynecology & Obstetrics', icon: 'bi bi-balloon-heart', color: 'bg-rose-100 text-rose-700', blurb: 'Prenatal care, delivery suites and women\'s health.', capacity: '110 patients/day' },
  { id: 8, name: 'ENT & Audiology', icon: 'bi bi-ear', color: 'bg-indigo-100 text-indigo-700', blurb: 'Ear, nose, throat care and hearing solutions.', capacity: '65 patients/day' },
]

export const doctors = [
  { id: 1, name: 'Dr. Sarah Mitchell', role: 'Cardiologist', department: 'Cardiology', experience: 18, rating: 4.9, reviews: 412, initials: 'SM', color: 'from-medical-500 to-medical-700', available: true, price: 45, bio: 'Specialist in interventional cardiology and preventive heart care.' },
  { id: 2, name: 'Dr. James Okafor', role: 'Neurologist', department: 'Neurology', experience: 15, rating: 4.8, reviews: 356, initials: 'JO', color: 'from-violet-500 to-violet-700', available: true, price: 50, bio: 'Leads our stroke unit and advanced epilepsy programme.' },
  { id: 3, name: 'Dr. Emily Chen', role: 'Pediatrician', department: 'Pediatrics', experience: 12, rating: 4.9, reviews: 528, initials: 'EC', color: 'from-amber-400 to-orange-500', available: true, price: 35, bio: 'Gentle family-centred care for newborns through teens.' },
  { id: 4, name: 'Dr. Marcus Webb', role: 'Orthopedic Surgeon', department: 'Orthopedics', experience: 20, rating: 4.7, reviews: 301, initials: 'MW', color: 'from-teal-500 to-teal-700', available: false, price: 55, bio: 'Joint replacement and sports injury specialist.' },
  { id: 5, name: 'Dr. Priya Sharma', role: 'Dermatologist', department: 'Dermatology', experience: 10, rating: 4.8, reviews: 274, initials: 'PS', color: 'from-pink-400 to-rose-500', available: true, price: 40, bio: 'Focus on medical dermatology and laser therapy.' },
  { id: 6, name: 'Dr. Ahmed Hassan', role: 'ENT Surgeon', department: 'ENT & Audiology', experience: 14, rating: 4.7, reviews: 218, initials: 'AH', color: 'from-indigo-500 to-indigo-700', available: true, price: 38, bio: 'Rhinology and pediatric ENT specialist.' },
  { id: 7, name: 'Dr. Laura Bennett', role: 'Gynecologist', department: 'Gynecology & Obstetrics', experience: 16, rating: 4.9, reviews: 489, initials: 'LB', color: 'from-rose-400 to-pink-600', available: true, price: 45, bio: 'Obstetrics, fertility care and minimally invasive surgery.' },
  { id: 8, name: 'Dr. David Kim', role: 'Pulmonologist', department: 'Internal Medicine', experience: 13, rating: 4.6, reviews: 197, initials: 'DK', color: 'from-sky-500 to-cyan-600', available: false, price: 42, bio: 'Asthma, COPD and sleep medicine specialist.' },
]

export const doctorSchedule = [
  { day: 'Monday', slots: '08:00 – 17:00', doctorId: 1 },
  { day: 'Tuesday', slots: '08:00 – 17:00', doctorId: 2 },
  { day: 'Wednesday', slots: '08:00 – 17:00', doctorId: 3 },
  { day: 'Thursday', slots: '08:00 – 17:00', doctorId: 4 },
  { day: 'Friday', slots: '08:00 – 15:00', doctorId: 5 },
  { day: 'Saturday', slots: '09:00 – 13:00', doctorId: 6 },
  { day: 'Sunday', slots: 'Emergency only', doctorId: 7 },
]

export const timeSlots = ['09:00 AM', '09:30 AM', '10:00 AM', '10:30 AM', '11:00 AM', '11:30 AM', '02:00 PM', '02:30 PM', '03:00 PM', '03:30 PM', '04:00 PM', '04:30 PM']

export const healthArticles = [
  { id: 1, title: '5 Heart-Healthy Habits You Can Start Today', category: 'Heart Health', date: 'Aug 12, 2026', readTime: '6 min read', icon: 'bi bi-heart-pulse', color: 'from-rose-500 to-medical-600', excerpt: 'Small, evidence-based changes that dramatically reduce your cardiovascular risk.' },
  { id: 2, title: 'Understanding Your Blood Test Results', category: 'Diagnostics', date: 'Aug 08, 2026', readTime: '8 min read', icon: 'bi bi-droplet-half', color: 'from-medical-500 to-teal-600', excerpt: 'A plain-language guide to the most common lab values and what they mean.' },
  { id: 3, title: 'Seasonal Allergies: Prevention and Relief', category: 'Wellness', date: 'Jul 30, 2026', readTime: '5 min read', icon: 'bi bi-flower1', color: 'from-amber-400 to-orange-500', excerpt: 'Practical steps to manage sneezing, congestion and itchy eyes at home.' },
  { id: 4, title: 'What Your Sleep Position Says About Your Health', category: 'Sleep Health', date: 'Jul 22, 2026', readTime: '4 min read', icon: 'bi bi-moon-stars', color: 'from-violet-500 to-indigo-600', excerpt: 'How posture, pillows and habits affect sleep quality and recovery.' },
  { id: 5, title: 'A Parent\'s Guide to Childhood Vaccinations', category: 'Pediatrics', date: 'Jul 15, 2026', readTime: '7 min read', icon: 'bi bi-eyedropper', color: 'from-teal-500 to-emerald-600', excerpt: 'Everything you need to know about the immunisation schedule, explained simply.' },
  { id: 6, title: 'Diabetes-Friendly Meal Planning Made Easy', category: 'Nutrition', date: 'Jul 05, 2026', readTime: '9 min read', icon: 'bi bi-egg-fried', color: 'from-pink-400 to-rose-500', excerpt: 'Build balanced plates without giving up flavour — a practical guide.' },
]

export const healthTips = [
  { title: 'Hydration', icon: 'bi bi-cup-straw', tip: 'Aim for 8 glasses of water a day — more in hot weather or after exercise.' },
  { title: 'Movement', icon: 'bi bi-person-walking', tip: '150 minutes of moderate activity a week lowers risk of chronic disease.' },
  { title: 'Sleep', icon: 'bi bi-moon', tip: 'Adults need 7–9 hours. Keep a consistent sleep schedule even on weekends.' },
  { title: 'Screen breaks', icon: 'bi bi-phone', tip: 'Follow the 20-20-20 rule: every 20 minutes, look 20 feet away for 20 seconds.' },
]

export const testimonials = [
  { name: 'Margaret O.', role: 'Cardiology patient', initials: 'MO', color: 'from-rose-400 to-pink-500', text: 'From booking to follow-up, everything was seamless. Dr. Mitchell explained my treatment so clearly I left feeling confident, not anxious.', rating: 5 },
  { name: 'Daniel R.', role: 'Father of two', initials: 'DR', color: 'from-medical-400 to-medical-600', text: 'The pediatric team treated my kids with so much warmth. The online portal made scheduling and results effortless.', rating: 5 },
  { name: 'Amira S.', role: 'Orthopedic patient', initials: 'AS', color: 'from-teal-400 to-teal-600', text: 'My knee surgery and rehab went exactly as planned. The staff communicated at every single step. Truly world-class.', rating: 5 },
  { name: 'Tom H.', role: 'Wellness member', initials: 'TH', color: 'from-amber-400 to-orange-500', text: 'The health check-up package is incredible value. Results in 24 hours and a doctor who actually called me to discuss them.', rating: 4 },
]

export const faqs = [
  { q: 'How do I book an appointment?', a: 'Use the booking widget on our homepage or the "Book Appointment" button in the navigation. Choose your service, pick a doctor and time slot, and confirm with your details — you\'ll receive instant confirmation.' },
  { q: 'Can I cancel or reschedule my appointment?', a: 'Yes. You can manage your upcoming appointments from the Appointments page. Cancellations are free up to 4 hours before the scheduled time.' },
  { q: 'What should I bring to my first visit?', a: 'A valid photo ID, your insurance card (if applicable), a list of current medications, and any prior medical records or test results you have.' },
  { q: 'Do you offer virtual consultations?', a: 'Yes. Many specialists offer secure video consultations. Select "Virtual Visit" when booking and we\'ll send you the link before your appointment.' },
  { q: 'How do I get my lab results?', a: 'Results are published to your secure patient portal, usually within 24–48 hours. Your doctor\'s office will also call you if any result needs urgent attention.' },
  { q: 'Is the pharmacy open to walk-in customers?', a: 'Absolutely. Our public pharmacy is open daily from 8:00 AM to 9:00 PM for OTC products. Prescription orders can be placed online and picked up curbside.' },
  { q: 'Which insurance plans do you accept?', a: 'We partner with most major insurers. Visit the Insurance page for the full list, or call our billing team and we\'ll verify your coverage before your visit.' },
  { q: 'What are your visiting hours?', a: 'General visiting hours are 10:00 AM – 8:00 PM daily. ICUs and maternity wards have modified hours — please check with the nursing station.' },
]

export const pharmacyProducts = [
  { id: 1, name: 'Paracetamol 500mg', category: 'Pain Relief', price: 3.5, rx: false, icon: 'bi bi-capsule', color: 'bg-medical-100 text-medical-700', rating: 4.8, stock: 'In stock' },
  { id: 2, name: 'Vitamin D3 2000 IU', category: 'Vitamins', price: 8.9, rx: false, icon: 'bi bi-droplet', color: 'bg-amber-100 text-amber-700', rating: 4.7, stock: 'In stock' },
  { id: 3, name: 'Cetirizine 10mg', category: 'Allergy', price: 6.2, rx: false, icon: 'bi bi-flower1', color: 'bg-pink-100 text-pink-700', rating: 4.6, stock: 'In stock' },
  { id: 4, name: 'Ibuprofen 400mg', category: 'Pain Relief', price: 4.8, rx: false, icon: 'bi bi-tablet', color: 'bg-teal-100 text-teal-700', rating: 4.5, stock: 'In stock' },
  { id: 5, name: 'Amoxicillin 500mg', category: 'Antibiotics', price: 12.4, rx: true, icon: 'bi bi-shield-plus', color: 'bg-red-100 text-red-600', rating: 4.9, stock: 'Prescription required' },
  { id: 6, name: 'Omeprazole 20mg', category: 'Digestion', price: 9.6, rx: true, icon: 'bi bi-bandaid', color: 'bg-violet-100 text-violet-700', rating: 4.7, stock: 'Prescription required' },
  { id: 7, name: 'Omega-3 Fish Oil', category: 'Supplements', price: 14.5, rx: false, icon: 'bi bi-fish', color: 'bg-sky-100 text-sky-700', rating: 4.8, stock: 'In stock' },
  { id: 8, name: 'Saline Nasal Spray', category: 'First Aid', price: 5.4, rx: false, icon: 'bi bi-eyedropper', color: 'bg-cyan-100 text-cyan-700', rating: 4.4, stock: 'In stock' },
  { id: 9, name: 'Metformin 850mg', category: 'Diabetes', price: 7.3, rx: true, icon: 'bi bi-droplet-half', color: 'bg-indigo-100 text-indigo-700', rating: 4.6, stock: 'Prescription required' },
  { id: 10, name: 'Multivitamin Daily', category: 'Vitamins', price: 11.8, rx: false, icon: 'bi bi-capsule-pill', color: 'bg-emerald-100 text-emerald-700', rating: 4.7, stock: 'In stock' },
  { id: 11, name: 'Antiseptic Wipes', category: 'First Aid', price: 4.2, rx: false, icon: 'bi bi-bucket', color: 'bg-lime-100 text-lime-700', rating: 4.5, stock: 'In stock' },
  { id: 12, name: 'Loratadine 10mg', category: 'Allergy', price: 7.1, rx: false, icon: 'bi bi-flower2', color: 'bg-fuchsia-100 text-fuchsia-700', rating: 4.6, stock: 'In stock' },
]

export const labServices = [
  { id: 1, name: 'Complete Blood Count (CBC)', price: 18, turnaround: '24 hours', icon: 'bi bi-droplet-half', color: 'bg-red-100 text-red-600' },
  { id: 2, name: 'Lipid / Cholesterol Panel', price: 25, turnaround: '24 hours', icon: 'bi bi-heart-pulse', color: 'bg-medical-100 text-medical-700' },
  { id: 3, name: 'Blood Glucose (Fasting)', price: 12, turnaround: '12 hours', icon: 'bi bi-graph-up', color: 'bg-amber-100 text-amber-700' },
  { id: 4, name: 'Thyroid Function (TSH, T3, T4)', price: 32, turnaround: '48 hours', icon: 'bi bi-activity', color: 'bg-violet-100 text-violet-700' },
  { id: 5, name: 'Chest X-Ray', price: 45, turnaround: '6 hours', icon: 'bi bi-file-earmark-medical', color: 'bg-teal-100 text-teal-700' },
  { id: 6, name: 'MRI Scan (Single Region)', price: 240, turnaround: '48 hours', icon: 'bi bi-cpu', color: 'bg-indigo-100 text-indigo-700' },
  { id: 7, name: 'Urinalysis', price: 10, turnaround: '12 hours', icon: 'bi bi-bucket', color: 'bg-sky-100 text-sky-700' },
  { id: 8, name: 'Vitamin D & B12 Panel', price: 38, turnaround: '48 hours', icon: 'bi bi-brightness-high', color: 'bg-pink-100 text-pink-700' },
]

export const insurancePartners = [
  { name: 'BlueCross Health', code: 'BC-101', type: 'Full coverage', color: 'from-medical-500 to-medical-700' },
  { name: 'AetnaCare', code: 'AC-210', type: 'Major medical', color: 'from-teal-500 to-teal-700' },
  { name: 'MediShield Global', code: 'MG-330', type: 'International', color: 'from-violet-500 to-violet-700' },
  { name: 'UnitedWell', code: 'UW-045', type: 'Full coverage', color: 'from-amber-500 to-orange-600' },
  { name: 'Cigna Health Plus', code: 'CH-088', type: 'Corporate plans', color: 'from-rose-500 to-pink-600' },
  { name: 'HumanaCare', code: 'HC-556', type: 'Senior plans', color: 'from-emerald-500 to-green-600' },
  { name: 'Kaiser Med', code: 'KM-212', type: 'Full coverage', color: 'from-sky-500 to-cyan-600' },
  { name: 'Allianz Health', code: 'AH-904', type: 'International', color: 'from-indigo-500 to-blue-600' },
]

export const emergencyContacts = [
  { title: 'Emergency Room', phone: '911', note: '24/7 — for life-threatening emergencies', icon: 'bi bi-heart-pulse', color: 'bg-red-100 text-red-600' },
  { title: 'Ambulance Dispatch', phone: '999', note: '24/7 — immediate response', icon: 'bi bi-truck', color: 'bg-amber-100 text-amber-700' },
  { title: 'Poison Control', phone: '1-800-222-1222', note: '24/7 — poison & toxic exposure', icon: 'bi bi-bug', color: 'bg-emerald-100 text-emerald-700' },
  { title: 'Nurse Hotline', phone: '1-800-555-0142', note: 'Daily 8AM – 10PM — medical advice', icon: 'bi bi-telephone', color: 'bg-medical-100 text-medical-700' },
  { title: 'Mental Health Crisis', phone: '988', note: '24/7 — emotional & mental support', icon: 'bi bi-chat-heart', color: 'bg-violet-100 text-violet-700' },
  { title: 'Appointments Desk', phone: '1-800-555-0100', note: 'Mon–Fri 8AM – 6PM — scheduling', icon: 'bi bi-calendar2-check', color: 'bg-teal-100 text-teal-700' },
]

export const hospitalAddress = {
  line1: '120 Wellness Boulevard',
  line2: 'Suite 400, Medical District',
  city: 'Springfield',
  zip: '62704',
  lat: 39.7871,
  lng: -89.6441,
  phone: '+1 (555) 010-0200',
  fax: '+1 (555) 010-0201',
  email: 'care@smarthospital.org',
  hours: 'Open 24 hours · Pharmacy 8AM – 9PM',
}

export const services = [
  { title: 'Emergency Care', icon: 'bi bi-activity', color: 'bg-red-100 text-red-600', text: 'Board-certified emergency physicians, rapid triage and trauma-ready facilities — open 24/7.' },
  { title: 'Outpatient Clinics', icon: 'bi bi-person-heart', color: 'bg-medical-100 text-medical-700', text: 'Same-week appointments across 20+ specialties with minimal waiting.' },
  { title: 'Diagnostic Imaging', icon: 'bi bi-cpu', color: 'bg-violet-100 text-violet-700', text: 'MRI, CT, ultrasound and X-ray with radiologist-reviewed reports in hours.' },
  { title: 'Surgery & Recovery', icon: 'bi bi-scissors', color: 'bg-teal-100 text-teal-700', text: 'Minimally invasive procedures with dedicated recovery suites and nursing.' },
  { title: 'Maternity & Newborn', icon: 'bi bi-balloon-heart', color: 'bg-rose-100 text-rose-700', text: 'Private delivery suites, neonatal care and 24/7 lactation support.' },
  { title: 'Rehabilitation', icon: 'bi bi-person-walking', color: 'bg-amber-100 text-amber-700', text: 'Physical, occupational and speech therapy to get you back to life.' },
]

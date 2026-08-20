import HomeView from '../../views/public/Home.vue'
import DoctorsView from '../../views/public/Doctors.vue'
import DepartmentsView from '../../views/public/Departments.vue'
import ServicesView from '../../views/public/Services.vue'
import PharmacyView from '../../views/public/Pharmacy.vue'
import AppointmentsView from '../../views/public/Appointments.vue'
import HealthArticlesView from '../../views/public/HealthArticles.vue'
import ContactView from '../../views/public/Contact.vue'
import EmergencyView from '../../views/public/Emergency.vue'
import LocationView from '../../views/public/Location.vue'

import InfoPage from '../../components/public/common/InfoPage.vue'
import DoctorDetails from '../../components/public/doctors/DoctorDetails.vue'
import DoctorSchedule from '../../components/public/doctors/DoctorSchedule.vue'
import DepartmentDetails from '../../components/public/departments/DepartmentDetails.vue'
import ServiceDetails from '../../components/public/services/ServiceDetails.vue'
import ArticleDetails from '../../components/public/articles/ArticleDetails.vue'
import BookAppointmentForm from '../../components/public/appointments/BookAppointmentForm.vue'
import LabServices from '../../components/public/laboratory/LabServices.vue'

export const publicRoutes = [
  { path: '', name: 'public-home', component: HomeView },
  { path: 'doctors', name: 'public-doctors', component: DoctorsView },
  { path: 'departments', name: 'public-departments', component: DepartmentsView },
  { path: 'services', name: 'public-services', component: ServicesView },
  { path: 'pharmacy', name: 'public-pharmacy', component: PharmacyView },
  { path: 'appointments', name: 'public-appointments', component: AppointmentsView, meta: { requiresAuth: true } },
  { path: 'health-articles', name: 'public-health-articles', component: HealthArticlesView },
  { path: 'contact', name: 'public-contact', component: ContactView },
  { path: 'emergency', name: 'public-emergency', component: EmergencyView },

  { path: 'doctor-details', name: 'public-doctor-details', component: DoctorDetails },
  { path: 'doctor-schedule', name: 'public-doctor-schedule', component: DoctorSchedule },
  { path: 'department-details', name: 'public-department-details', component: DepartmentDetails },
  { path: 'service-details', name: 'public-service-details', component: ServiceDetails },
  { path: 'health-article-details', name: 'public-health-article-details', component: ArticleDetails },
  { path: 'book-appointment', name: 'public-book-appointment', component: BookAppointmentForm, meta: { requiresAuth: true } },
  { path: 'laboratory', name: 'public-laboratory', component: LabServices },

  { path: 'about', name: 'public-about', component: InfoPage, props: { content: 'about' } },
  { path: 'faqs', name: 'public-faqs', component: InfoPage, props: { content: 'faqs' } },
  { path: 'health-tips', name: 'public-health-tips', component: InfoPage, props: { content: 'health-tips' } },
  { path: 'insurance', name: 'public-insurance', component: InfoPage, props: { content: 'insurance' } },
  { path: 'location', name: 'public-location', component: LocationView },
  { path: 'privacy', name: 'public-privacy', component: InfoPage, props: { content: 'privacy' } },
  { path: 'terms', name: 'public-terms', component: InfoPage, props: { content: 'terms' } },

  { path: 'appointment-success', redirect: '/appointments' },
]

export const publicPaths = publicRoutes.map((route) => `/${route.path}`)
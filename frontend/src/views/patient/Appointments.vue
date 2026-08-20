<template>
  <div class="page">
    <PageHeader title="My Appointments" subtitle="Review and manage your scheduled consultations.">
      <template #actions>
        <RouterLink to="/patient/book-appointment" class="btn btn-primary">
          <i class="bi bi-calendar-plus" aria-hidden="true"></i>
          Book Appointment
        </RouterLink>
      </template>
    </PageHeader>

    <div class="toolbar">
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status" @change="onFilterChange">
        <option value="">All Statuses</option>
        <option value="pending">Pending</option>
        <option value="confirmed">Confirmed</option>
        <option value="completed">Completed</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <button v-if="filterStatus" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filter
      </button>
    </div>

    <div class="card view-fade">
      <LoadingState v-if="loading" text="Loading appointments…" :rows="4" />
      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead>
              <tr>
                <th>Doctor</th>
                <th>Date</th>
                <th>Time</th>
                <th>Status</th>
                <th>Reason</th>
                <th class="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="a in appointments" :key="a.id">
                <td data-label="Doctor">
                  <div class="cell-user">
                    <div class="avatar">{{ getInitials(a.doctor?.name) }}</div>
                    <div>
                      <div class="name">{{ a.doctor?.name || '—' }}</div>
                      <div class="meta">{{ a.doctor?.specialization || 'General' }}</div>
                    </div>
                  </div>
                </td>
                <td data-label="Date">{{ formatDate(a.appointment_date) }}</td>
                <td data-label="Time">{{ a.appointment_time || '—' }}</td>
                <td data-label="Status">
                  <span class="badge" :class="statusBadge(a.status)">{{ a.status }}</span>
                </td>
                <td data-label="Reason"><span class="muted">{{ a.reason || '—' }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <button
                      v-if="a.status === 'pending' || a.status === 'confirmed'"
                      type="button"
                      class="btn btn-outline btn-sm"
                      @click="openCancel(a)"
                    >
                      <i class="bi bi-x-circle" aria-hidden="true"></i>
                      Cancel
                    </button>
                  </div>
                </td>
              </tr>
              <tr v-if="appointments.length === 0">
                <td colspan="6">
                  <EmptyState
                    icon="bi bi-calendar-x"
                    title="No appointments found"
                    message="Try adjusting the status filter or book a new appointment."
                  >
                    <RouterLink to="/patient/book-appointment" class="btn btn-primary btn-sm">
                      <i class="bi bi-calendar-plus" aria-hidden="true"></i>
                      Book Appointment
                    </RouterLink>
                  </EmptyState>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="lastPage > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ total }} appointments</span>
          <AppPagination :current-page="currentPage" :total-pages="lastPage" @change="goPage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showCancel" :title="`Cancel Appointment #${cancelTarget?.id || ''}`">
      <div class="form-group">
        <label class="form-label" for="cancel-reason">Reason for cancellation</label>
        <textarea
          id="cancel-reason"
          class="form-control"
          rows="3"
          v-model="cancelReason"
          placeholder="Tell us why you're cancelling…"
        ></textarea>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showCancel = false" :disabled="cancelling">Keep Appointment</button>
        <button type="button" class="btn btn-danger" @click="confirmCancel" :disabled="cancelling">
          <span v-if="cancelling" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-x-circle" aria-hidden="true"></i>
          Cancel Appointment
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { getMyAppointments } from '../../services/patientService'
import { cancelAppointment } from '../../services/appointmentService'
import { getInitials, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import AppModal from '../../components/common/AppModal.vue'

const toast = useToast()

const PER_PAGE = 20

const loading = ref(false)
const appointments = ref([])
const total = ref(0)
const lastPage = ref(1)
const currentPage = ref(1)
const filterStatus = ref('')

const showCancel = ref(false)
const cancelTarget = ref(null)
const cancelReason = ref('')
const cancelling = ref(false)

const start = computed(() => (total.value === 0 ? 0 : (currentPage.value - 1) * PER_PAGE + 1))
const end = computed(() => Math.min(currentPage.value * PER_PAGE, total.value))

const statusBadge = (s) =>
  ({ pending: 'badge-warning', confirmed: 'badge-info', completed: 'badge-success', cancelled: 'badge-danger' }[s] || 'badge-muted')

const load = async () => {
  loading.value = true
  try {
    const res = await getMyAppointments({
      status: filterStatus.value || undefined,
      page: currentPage.value,
      per_page: PER_PAGE,
    })
    appointments.value = res?.data ?? []
    total.value = res?.total ?? 0
    lastPage.value = res?.last_page ?? 1
  } catch (error) {
    toast.error(error.message)
  } finally {
    loading.value = false
  }
}

const onFilterChange = () => {
  currentPage.value = 1
  load()
}

const resetFilters = () => {
  filterStatus.value = ''
  currentPage.value = 1
  load()
}

const goPage = (page) => {
  currentPage.value = page
  load()
}

function openCancel(a) {
  cancelTarget.value = a
  cancelReason.value = ''
  showCancel.value = true
}

const confirmCancel = async () => {
  if (cancelling.value) return
  cancelling.value = true
  try {
    await cancelAppointment(cancelTarget.value.id, { reason: cancelReason.value || 'No reason provided' })
    toast.success('Appointment cancelled')
    showCancel.value = false
    cancelTarget.value = null
    load()
  } catch (error) {
    toast.error(error.message)
  } finally {
    cancelling.value = false
  }
}

onMounted(load)
</script>

<style scoped>
.justify-end {
  justify-content: flex-end;
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}
</style>
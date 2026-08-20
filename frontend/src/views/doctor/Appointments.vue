<template>
  <div class="page">
    <PageHeader title="Appointments" subtitle="Manage your consultation schedule and patient visits." />

    <div class="tabs">
      <button v-for="t in tabs" :key="t.key" class="tab" :class="{ active: tab === t.key }" type="button" @click="switchTab(t.key)">
        <i :class="t.icon" aria-hidden="true"></i> {{ t.label }}
      </button>
    </div>

    <div class="toolbar">
      <DateFilter v-model="dateFilter" />
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="card">
      <LoadingState v-if="loading" text="Loading appointments…" :rows="6" />
      <template v-else>
        <div class="table-wrap">
          <table class="data-table responsive">
            <thead><tr><th>Patient</th><th>Date</th><th>Time</th><th>Reason</th><th>Status</th><th class="text-right">Actions</th></tr></thead>
            <tbody>
              <tr v-for="a in appointments" :key="a.id">
                <td data-label="Patient">
                  <div class="cell-user">
                    <div class="avatar sm">{{ getInitials(a.patient?.name) }}</div>
                    <div class="name">
                      {{ a.patient?.name }}
                      <span v-if="a.patient?.phone" class="muted">· {{ a.patient.phone }}</span>
                    </div>
                  </div>
                </td>
                <td data-label="Date">{{ formatDate(a.appointment_date) }}</td>
                <td data-label="Time"><span class="muted">{{ fmtTime(a.appointment_time) }}</span></td>
                <td data-label="Reason"><span class="muted">{{ a.reason || '—' }}</span></td>
                <td data-label="Status"><span class="badge" :class="statusClass(a.status)">{{ a.status }}</span></td>
                <td data-label="Actions">
                  <div class="row-actions justify-end">
                    <button v-if="a.status === 'pending'" class="btn btn-primary btn-sm" type="button" :disabled="busy === a.id" @click="confirmAppointment(a)">
                      <i class="bi bi-check2" aria-hidden="true"></i> Confirm
                    </button>
                    <button v-if="a.status === 'confirmed'" class="btn btn-primary btn-sm" type="button" :disabled="busy === a.id" @click="completeAppointment(a)">
                      <i class="bi bi-check2-all" aria-hidden="true"></i> Complete
                    </button>
                    <IconButton v-if="a.status === 'pending' || a.status === 'confirmed'" icon="bi bi-x-lg" label="Cancel appointment" tone="danger" :disabled="busy === a.id" @click="openCancel(a)" />
                  </div>
                </td>
              </tr>
              <tr v-if="!appointments.length">
                <td colspan="6">
                  <EmptyState icon="bi bi-calendar-x" title="No appointments found" message="No appointments match your filters." />
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div v-if="totalPages > 1" class="card-pad flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ store.pagination.total }} appointments</span>
          <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="changePage" />
        </div>
      </template>
    </div>

    <AppModal v-model="showCancel" title="Cancel appointment">
      <p class="cancel-hint">Provide a reason for cancelling this appointment with {{ cancelTarget?.patient?.name || 'the patient' }}.</p>
      <div class="form-group">
        <label class="form-label" for="c-reason">Reason</label>
        <textarea id="c-reason" class="form-control" rows="3" v-model="cancelReason" placeholder="e.g. Patient requested reschedule"></textarea>
      </div>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showCancel = false" :disabled="busy">Cancel</button>
        <button type="button" class="btn btn-danger" @click="confirmCancel" :disabled="busy">
          <span v-if="busy" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-x-lg" aria-hidden="true"></i>
          Cancel Appointment
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useToast } from 'vue-toastification'
import { useAppointmentStore } from '../../stores/appointmentStore'
import { formatDate, getInitials } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DateFilter from '../../components/common/DateFilter.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import IconButton from '../../components/common/IconButton.vue'
import AppModal from '../../components/common/AppModal.vue'
import AppPagination from '../../components/common/AppPagination.vue'

const toast = useToast()
const store = useAppointmentStore()

const tabs = [
  { key: 'all', label: 'All', icon: 'bi-collection' },
  { key: 'pending', label: 'Pending', icon: 'bi-hourglass-split' },
  { key: 'confirmed', label: 'Confirmed', icon: 'bi-check-circle' },
  { key: 'completed', label: 'Completed', icon: 'bi-check2-circle' },
  { key: 'cancelled', label: 'Cancelled', icon: 'bi-x-circle' },
]
const tab = ref('all')
const dateFilter = ref('')
const currentPage = ref(1)
const perPage = 12
const loading = ref(false)
const busy = ref(null)

const appointments = computed(() => store.list)
const totalPages = computed(() => store.pagination.last_page || 1)
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, store.pagination.total || 0))
const hasActiveFilters = computed(() => Boolean(dateFilter.value))

const statusClass = (s) => ({ pending: 'badge-warning', confirmed: 'badge-success', completed: 'badge-info', cancelled: 'badge-danger' }[s] || 'badge-muted')
const fmtTime = (t) => (t ? String(t).slice(0, 5) : '—')

async function load() {
  loading.value = true
  try {
    await store.fetchAppointments({
      status: tab.value === 'all' ? '' : tab.value,
      date: dateFilter.value || '',
      page: currentPage.value,
      per_page: perPage,
    })
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
}

function switchTab(key) {
  tab.value = key
  currentPage.value = 1
  load()
}

function changePage(page) {
  currentPage.value = page
  load()
}

watch(dateFilter, () => {
  currentPage.value = 1
  load()
})

const resetFilters = () => {
  dateFilter.value = ''
  currentPage.value = 1
  load()
}

async function confirmAppointment(a) {
  busy.value = a.id
  try {
    await store.editAppointment(a.id, { status: 'confirmed' })
    toast.success(`Appointment ${a.id} confirmed`)
    await load()
  } catch (e) {
    toast.error(e.message)
  } finally {
    busy.value = null
  }
}

async function completeAppointment(a) {
  busy.value = a.id
  try {
    await store.editAppointment(a.id, { status: 'completed' })
    toast.success(`Appointment ${a.id} completed`)
    await load()
  } catch (e) {
    toast.error(e.message)
  } finally {
    busy.value = null
  }
}

const showCancel = ref(false)
const cancelTarget = ref(null)
const cancelReason = ref('')

function openCancel(a) {
  cancelTarget.value = a
  cancelReason.value = ''
  showCancel.value = true
}

async function confirmCancel() {
  if (!cancelReason.value.trim()) {
    toast.warning('Please provide a reason for cancellation')
    return
  }
  busy.value = cancelTarget.value.id
  try {
    await store.cancelAppointment(cancelTarget.value.id, { reason: cancelReason.value.trim() })
    toast.success(`Appointment ${cancelTarget.value.id} cancelled`)
    showCancel.value = false
    cancelTarget.value = null
    await load()
  } catch (e) {
    toast.error(e.message)
  } finally {
    busy.value = null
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

.cancel-hint {
  margin: 0 0 0.9rem;
  font-size: 13.5px;
  color: var(--text-secondary);
  line-height: 1.5;
}
</style>
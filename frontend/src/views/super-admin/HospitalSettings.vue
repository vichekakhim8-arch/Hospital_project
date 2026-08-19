<template>
  <div class="page">
    <PageHeader title="Hospital Settings" subtitle="Manage hospitals, branches and their configurations.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-plus-circle" aria-hidden="true"></i> Add Hospital</button>
      </template>
    </PageHeader>

    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search hospitals…" label="Search hospitals" />
      <select class="form-select" v-model="filterStatus" aria-label="Filter by status">
        <option value="">All Status</option>
        <option value="Active">Active</option>
        <option value="Suspended">Suspended</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <div class="grid grid-2">
      <div class="card card-hover card-pad" v-for="h in filtered" :key="h.id">
        <div class="flex items-center gap-3 hosp-head">
          <div class="hospital-icon"><i class="bi bi-hospital" aria-hidden="true"></i></div>
          <div class="hosp-title">
            <div class="strong">{{ h.name }}</div>
            <div class="muted">{{ h.location }}</div>
          </div>
          <span class="badge" :class="h.status === 'Active' ? 'badge-success' : 'badge-danger'">{{ h.status }}</span>
        </div>
        <div class="hospital-meta">
          <div><i class="bi bi-people" aria-hidden="true"></i> {{ h.users }} users</div>
          <div><i class="bi bi-bed" aria-hidden="true"></i> {{ h.beds }} beds</div>
          <div><i class="bi bi-activity" aria-hidden="true"></i> {{ h.load }}% load</div>
        </div>
        <div class="row-actions mt-3">
          <button class="btn btn-ghost btn-sm flex-1" type="button" @click="openView(h)"><i class="bi bi-eye" aria-hidden="true"></i> View</button>
          <button class="btn btn-outline btn-sm flex-1" type="button" @click="openForm(h)"><i class="bi bi-pencil" aria-hidden="true"></i> Edit</button>
          <button class="btn btn-ghost btn-sm flex-1" :class="{ 'text-danger': h.status === 'Active' }" type="button" @click="openToggle(h)"><i class="bi bi-power" aria-hidden="true"></i> {{ h.status === 'Active' ? 'Suspend' : 'Activate' }}</button>
        </div>
      </div>
      <div v-if="!filtered.length" class="card">
        <EmptyState icon="bi bi-hospital" title="No hospitals found" message="Try adjusting your search or filters.">
          <button class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
        </EmptyState>
      </div>
    </div>

    <!-- Add / Edit hospital modal -->
    <AppModal v-model="showForm" :title="editing ? 'Edit Hospital' : 'Add Hospital'">
      <form @submit.prevent="saveHospital" novalidate>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="h-name">Hospital name</label>
            <input id="h-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Central Medical" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="form-group">
            <label class="form-label" for="h-location">Location</label>
            <input id="h-location" class="form-control" v-model="form.location" placeholder="e.g. Downtown" />
          </div>
        </div>
        <div class="grid grid-3">
          <div class="form-group">
            <label class="form-label" for="h-users">Users</label>
            <input id="h-users" class="form-control" type="number" min="0" v-model.number="form.users" />
          </div>
          <div class="form-group">
            <label class="form-label" for="h-beds">Beds</label>
            <input id="h-beds" class="form-control" type="number" min="0" v-model.number="form.beds" />
          </div>
          <div class="form-group">
            <label class="form-label" for="h-load">Load %</label>
            <input id="h-load" class="form-control" type="number" min="0" max="100" v-model.number="form.load" />
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="saveHospital" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Hospital' }}
        </button>
      </template>
    </AppModal>

    <!-- View hospital modal -->
    <AppModal v-model="showView" :title="viewing?.name || 'Hospital'">
      <div v-if="viewing" class="hospital-detail">
        <div class="profile-hero">
          <div class="hospital-icon lg"><i class="bi bi-hospital" aria-hidden="true"></i></div>
          <div class="profile-id">
            <div class="profile-name">{{ viewing.name }}</div>
            <div class="profile-meta"><i class="bi bi-geo-alt" aria-hidden="true"></i> {{ viewing.location }}</div>
          </div>
          <span class="badge" :class="viewing.status === 'Active' ? 'badge-success' : 'badge-danger'">{{ viewing.status }}</span>
        </div>
        <div class="divider"></div>
        <div class="profile-grid">
          <div class="profile-field">
            <span class="profile-label">Users</span>
            <span class="profile-value">{{ viewing.users }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Beds</span>
            <span class="profile-value">{{ viewing.beds }}</span>
          </div>
          <div class="profile-field">
            <span class="profile-label">Load</span>
            <span class="profile-value">{{ viewing.load }}%</span>
          </div>
        </div>
      </div>
    </AppModal>

    <!-- Suspend / Activate confirmation -->
    <ConfirmDialog
      v-model="showToggle"
      :title="toggleTarget?.status === 'Active' ? 'Suspend hospital?' : 'Activate hospital?'"
      :message="`${toggleTarget?.status === 'Active' ? 'Suspend' : 'Activate'} ${toggleTarget?.name || 'this hospital'}? ${toggleTarget?.status === 'Active' ? 'Staff will lose access until it is reactivated.' : 'Staff access will be restored.'}`"
      :confirm-text="toggleTarget?.status === 'Active' ? 'Suspend' : 'Activate'"
      :tone="toggleTarget?.status === 'Active' ? 'danger' : 'warning'"
      :icon="toggleTarget?.status === 'Active' ? 'bi bi-power' : 'bi bi-check-circle'"
      @confirm="confirmToggle"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()

const search = ref('')
const filterStatus = ref('')

const saving = ref(false)
const showForm = ref(false)
const showView = ref(false)
const showToggle = ref(false)
const editing = ref(null)
const viewing = ref(null)
const toggleTarget = ref(null)
const errors = ref({})

const hospitals = ref([
  { id: 1, name: 'Central Medical', location: 'Downtown', users: 1240, beds: 320, load: 78, status: 'Active' },
  { id: 2, name: 'Northside Clinic', location: 'North District', users: 640, beds: 120, load: 54, status: 'Active' },
  { id: 3, name: 'Eastview Hospital', location: 'East End', users: 980, beds: 240, load: 88, status: 'Active' },
  { id: 4, name: 'Southgate Care', location: 'South Gate', users: 410, beds: 90, load: 41, status: 'Suspended' },
  { id: 5, name: 'Westend Health', location: 'West End', users: 720, beds: 160, load: 63, status: 'Active' },
  { id: 6, name: 'Riverside Medical', location: 'Riverside', users: 530, beds: 110, load: 49, status: 'Active' },
])

const form = ref(blankForm())

function blankForm() {
  return { name: '', location: '', users: 0, beds: 0, load: 0 }
}

function openForm(h) {
  editing.value = h ? h.id : null
  form.value = h ? { name: h.name, location: h.location, users: h.users, beds: h.beds, load: h.load } : blankForm()
  errors.value = {}
  showForm.value = true
}

function validate() {
  const errs = {}
  if (!form.value.name.trim()) errs.name = 'Hospital name is required'
  errors.value = errs
  return Object.keys(errs).length === 0
}

function saveHospital() {
  if (saving.value) return
  if (!validate()) return
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = hospitals.value.findIndex((x) => x.id === editing.value)
      if (i > -1) hospitals.value[i] = { ...hospitals.value[i], ...form.value }
      toast.success('Hospital updated successfully')
    } else {
      const id = Math.max(0, ...hospitals.value.map((x) => x.id)) + 1
      hospitals.value.unshift({ ...form.value, id, status: 'Active' })
      toast.success('Hospital added successfully')
    }
    saving.value = false
    showForm.value = false
  }, 500)
}

function openView(h) {
  viewing.value = h
  showView.value = true
}

function openToggle(h) {
  toggleTarget.value = h
  showToggle.value = true
}

function confirmToggle() {
  toggleTarget.value.status = toggleTarget.value.status === 'Active' ? 'Suspended' : 'Active'
  toast.success(`${toggleTarget.value.name} is now ${toggleTarget.value.status}`)
  showToggle.value = false
  toggleTarget.value = null
}

const resetFilters = () => {
  search.value = ''
  filterStatus.value = ''
}

const hasActiveFilters = computed(() => Boolean(search.value || filterStatus.value))

const filtered = computed(() =>
  hospitals.value.filter(h => {
    const q = search.value.toLowerCase()
    const match = !q || h.name.toLowerCase().includes(q) || h.location.toLowerCase().includes(q)
    const s = !filterStatus.value || h.status === filterStatus.value
    return match && s
  })
)
</script>

<style scoped>
.hosp-head { margin-bottom: 0.85rem; }
.hosp-title { min-width: 0; flex: 1; }
.hospital-icon {
  width: 44px; height: 44px; min-width: 44px; border-radius: 12px;
  display: flex; align-items: center; justify-content: center;
  background: var(--primary); color: #fff; font-size: 1.2rem;
}
.hospital-icon.lg { width: 52px; height: 52px; font-size: 1.4rem; }
.hospital-meta {
  display: flex; gap: 1rem; flex-wrap: wrap;
  font-size: 12.5px; color: var(--text-muted);
  padding: 0.4rem 0; border-top: 1px solid var(--border);
}
.hospital-meta i { color: var(--primary); margin-right: 0.35rem; }
.text-danger { color: var(--danger); }
.flex-1 { flex: 1; }

/* View modal */
.profile-hero {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}
.profile-id { flex: 1; min-width: 180px; }
.profile-name { font-size: 18px; font-weight: 700; color: var(--text-strong); }
.profile-meta { font-size: 13px; color: var(--text-secondary); display: flex; align-items: center; gap: 0.35rem; margin-top: 2px; }
.profile-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; }
.profile-field { display: flex; flex-direction: column; gap: 2px; }
.profile-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: 0.5px; color: var(--text-muted); }
.profile-value { font-size: 14px; font-weight: 600; color: var(--text-strong); }
</style>

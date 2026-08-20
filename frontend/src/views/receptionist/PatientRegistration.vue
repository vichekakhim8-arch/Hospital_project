<template>
  <div class="page">
    <PageHeader title="Patient Registration" subtitle="Register new patients and maintain records.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-person-plus" aria-hidden="true"></i> Register Patient</button>
      </template>
    </PageHeader>

    <div class="split-2 reg-layout">
      <div class="card reg-form-card">
        <div class="card-head"><div><h3>{{ editing ? 'Edit patient' : 'New patient' }}</h3><div class="sub">Personal &amp; contact details</div></div></div>
        <div v-if="errors.form" class="alert alert-danger">
          <i class="bi bi-exclamation-triangle" aria-hidden="true"></i>
          {{ errors.form }}
        </div>
        <form class="reg-form" @submit.prevent="save" novalidate>
          <div class="form-group">
            <label class="form-label" for="pr-name">Full name</label>
            <input id="pr-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. John Doe" />
            <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
          </div>
          <div class="grid grid-3">
            <div class="form-group">
              <label class="form-label" for="pr-gender">Gender</label>
              <select id="pr-gender" class="form-control form-select" v-model="form.gender"><option>Male</option><option>Female</option><option>Other</option></select>
            </div>
            <div class="form-group">
              <label class="form-label" for="pr-age">Age</label>
              <input id="pr-age" class="form-control" type="number" min="0" max="120" v-model.number="form.age" />
            </div>
            <div class="form-group">
              <label class="form-label" for="pr-blood">Blood</label>
              <select id="pr-blood" class="form-control form-select" v-model="form.blood"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select>
            </div>
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="pr-phone">Phone</label>
              <input id="pr-phone" class="form-control" v-model="form.phone" placeholder="+1 555 0000" />
            </div>
            <div class="form-group">
              <label class="form-label" for="pr-email">Email</label>
              <input id="pr-email" class="form-control" type="email" v-model="form.email" placeholder="name@mail.com" />
            </div>
          </div>
          <div class="form-group">
            <label class="form-label" for="pr-address">Address</label>
            <textarea id="pr-address" class="form-control" v-model="form.address" rows="2" placeholder="Street, city, country"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label" for="pr-notes">Allergies / Notes</label>
            <textarea id="pr-notes" class="form-control" v-model="form.notes" rows="2" placeholder="Optional medical notes"></textarea>
          </div>
          <div class="modal-foot">
            <button type="button" class="btn btn-outline" @click="reset">Clear</button>
            <button type="submit" class="btn btn-primary" :disabled="saving">
              <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
              <i v-else class="bi bi-check2" aria-hidden="true"></i>
              {{ editing ? 'Update' : 'Register' }}
            </button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-head"><div><h3>Patient list</h3><div class="sub">{{ patients.length }} registered</div></div></div>
        <div class="toolbar" style="margin-bottom:0.9rem">
          <SearchInput v-model="search" placeholder="Search patients…" label="Search patients" />
        </div>
        <LoadingState v-if="loading" :rows="4" />
        <ErrorState v-else-if="error" :message="error" @retry="fetchPatients" />
        <template v-else>
          <div class="pat-list">
            <div v-for="p in pagedPatients" :key="p.id" class="pat-row" :class="{ active: editing===p.id }">
              <div class="avatar sm">{{ initials(p.name) }}</div>
              <div class="pat-info">
                <div class="pat-name">{{ p.name }}</div>
                <div class="pat-sub">{{ p.gender ?? '—' }} · {{ p.age ?? '—' }}y · <span class="badge badge-danger" style="font-size:0.6rem">{{ p.blood ?? p.blood_type ?? '—' }}</span></div>
              </div>
              <div class="row-actions">
                <IconButton icon="bi bi-pencil" label="Edit patient" @click="openForm(p)" />
                <IconButton icon="bi bi-calendar-plus" label="Book appointment" @click="book(p)" />
              </div>
            </div>
            <EmptyState v-if="!pagedPatients.length" icon="bi bi-people" title="No patients found" message="Try a different search." />
          </div>
          <div class="card-pad flex items-center table-footer">
            <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ filtered.length }} patients</span>
            <AppPagination :current-page="currentPage" :total-pages="totalPages" @change="currentPage = $event" />
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import AppPagination from '../../components/common/AppPagination.vue'
import { getInitials } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'
import { getPatients, createPatient, updatePatient } from '../../services/patientService'

const router = useRouter()
const toast = useToast()

const search = ref('')
const currentPage = ref(1)
const perPage = 8
const editing = ref(null)
const saving = ref(false)
const errors = ref({})

const loading = ref(false)
const error = ref('')
const patients = ref([])

const form = ref(blank())

function blank() {
  return { name: '', gender: 'Male', age: null, blood: 'O+', phone: '', email: '', address: '', notes: '' }
}

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchPatients() {
  loading.value = true
  error.value = ''
  try {
    patients.value = toList(await getPatients())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

const initials = (n) => getInitials(n)

const filtered = computed(() =>
  patients.value.filter((p) => {
    const q = search.value.toLowerCase()
    const name = String(p.name ?? '').toLowerCase()
    const phone = String(p.phone ?? '')
    return !q || name.includes(q) || phone.includes(q) || String(p.id ?? '').includes(q)
  })
)

const totalPages = computed(() => Math.max(1, Math.ceil(filtered.value.length / perPage)))
const start = computed(() => (currentPage.value - 1) * perPage + 1)
const end = computed(() => Math.min(currentPage.value * perPage, filtered.value.length))
const pagedPatients = computed(() => filtered.value.slice((currentPage.value - 1) * perPage, currentPage.value * perPage))

function openForm(p) {
  editing.value = p ? p.id ?? null : null
  form.value = p
    ? { name: p.name ?? '', gender: p.gender ?? 'Male', age: p.age ?? null, blood: p.blood ?? p.blood_type ?? 'O+', phone: p.phone ?? '', email: p.email ?? '', address: p.address ?? '', notes: p.notes ?? '' }
    : blank()
  errors.value = {}
}

function reset() {
  editing.value = null
  form.value = blank()
  errors.value = {}
}

function payload() {
  const f = form.value
  return { name: f.name, gender: f.gender, age: f.age, blood: f.blood, phone: f.phone, email: f.email, address: f.address, notes: f.notes }
}

async function save() {
  if (saving.value) return
  if (!form.value.name.trim()) {
    errors.value = { name: 'Patient name is required' }
    return
  }
  saving.value = true
  errors.value = {}
  try {
    if (editing.value) {
      await updatePatient(editing.value, payload())
      toast.success('Patient updated')
    } else {
      await createPatient(payload())
      toast.success('Patient registered')
    }
    reset()
    currentPage.value = 1
    await fetchPatients()
  } catch (e) {
    if (e.status === 422 && e.errors) {
      errors.value = mapServerErrors(e.errors)
    } else {
      errors.value = { form: e.message }
      toast.error(e.message)
    }
  } finally {
    saving.value = false
  }
}

function book(p) {
  router.push({ path: '/receptionist/appointments', query: { patient: p.name ?? '' } })
}

watch(search, () => {
  currentPage.value = 1
})

onMounted(fetchPatients)
</script>

<style scoped>
.reg-layout { align-items: start; }
.reg-form-card { padding: 0; }
.reg-form { padding: 1.25rem; }
.reg-form .form-group { margin-bottom: 0.9rem; }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 0.5rem; }

.pat-list { padding: 0.5rem 1.25rem 1rem; display: flex; flex-direction: column; gap: 0.5rem; max-height: 560px; overflow-y: auto; }
.pat-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.6rem 0.7rem; border-radius: 12px; background: var(--surface-2); transition: all var(--transition); }
.pat-row.active { border: 1px solid var(--primary); background: var(--primary-soft); }
.pat-info { flex: 1; min-width: 0; }
.pat-name { font-weight: 600; color: var(--text-strong); font-size: 0.88rem; }
.pat-sub { font-size: 0.74rem; color: var(--text-muted); }

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  padding-bottom: 0.85rem;
}

.alert-danger {
  margin: 1.25rem 1.25rem 0;
}

@media (max-width: 1100px) {
  .reg-layout { grid-template-columns: 1fr; }
}
</style>
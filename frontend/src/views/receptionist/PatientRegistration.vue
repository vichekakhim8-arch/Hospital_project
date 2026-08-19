<template>
  <div class="page">
    <PageHeader title="Patient Registration" subtitle="Register new patients and maintain records.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-person-plus" aria-hidden="true"></i> Register Patient</button>
      </template>
    </PageHeader>

    <div class="split-2 reg-layout">
      <div class="card reg-form-card">
        <div class="card-head"><div><h3>{{ editing ? 'Edit patient' : 'New patient' }}</h3><div class="sub">Personal & contact details</div></div></div>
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
        <div class="card-head"><div><h3>Patient list</h3><div class="sub">{{ reception.patients.length }} registered</div></div></div>
        <div class="toolbar" style="margin-bottom:0.9rem">
          <SearchInput v-model="search" placeholder="Search patients…" label="Search patients" />
        </div>
        <div class="pat-list">
          <div v-for="p in filtered" :key="p.id" class="pat-row" :class="{ active: editing===p.id }">
            <div class="avatar sm">{{ initials(p.name) }}</div>
            <div class="pat-info">
              <div class="pat-name">{{ p.name }}</div>
              <div class="pat-sub">{{ p.gender }} · {{ p.age }}y · <span class="badge badge-danger" style="font-size:0.6rem">{{ p.blood }}</span></div>
            </div>
            <div class="row-actions">
              <IconButton icon="bi bi-pencil" label="Edit patient" @click="openForm(p)" />
              <IconButton icon="bi bi-calendar-plus" label="Book appointment" @click="book(p)" />
            </div>
          </div>
          <EmptyState v-if="!filtered.length" icon="bi bi-people" title="No patients found" message="Try a different search." />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import IconButton from '../../components/common/IconButton.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { reception, addPatient } from './data.js'

const router = useRouter()
const toast = useToast()

const search = ref('')
const editing = ref(null)
const saving = ref(false)
const errors = ref({})
const form = ref(blank())

function blank() {
  return { name: '', gender: 'Male', age: null, blood: 'O+', phone: '', email: '', address: '', notes: '' }
}
const filtered = computed(() =>
  reception.patients.filter((p) => !search.value || p.name.toLowerCase().includes(search.value.toLowerCase()))
)
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

function openForm(p) {
  editing.value = p ? p.id : null
  form.value = p ? { ...p } : blank()
  errors.value = {}
}
function reset() {
  editing.value = null
  form.value = blank()
  errors.value = {}
}
function save() {
  if (saving.value) return
  if (!form.value.name.trim()) {
    errors.value = { name: 'Patient name is required' }
    return
  }
  errors.value = {}
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = reception.patients.findIndex((x) => x.id === editing.value)
      if (i > -1) reception.patients[i] = { ...reception.patients[i], ...form.value }
      toast.success('Patient updated')
    } else {
      addPatient(form.value)
      toast.success('Patient registered')
    }
    saving.value = false
    reset()
  }, 400)
}
function book(p) {
  router.push({ path: '/receptionist/appointments', query: { patient: p.name } })
}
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

@media (max-width: 1100px) {
  .reg-layout { grid-template-columns: 1fr; }
}
</style>

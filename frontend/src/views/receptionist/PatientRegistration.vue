<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Patient Registration</h1>
        <p class="page-subtitle">Register new patients and maintain records.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openForm()"><i class="bi bi-person-plus"></i> Register Patient</button>
      </div>
    </div>

    <div class="split-2 reg-layout">
      <div class="card reg-form-card">
        <div class="card-head"><div><h3>{{ editing ? 'Edit patient' : 'New patient' }}</h3><div class="sub">Personal & contact details</div></div></div>
        <form class="reg-form" @submit.prevent="save">
          <div class="form-group"><label class="form-label">Full name</label><input class="form-control" v-model="form.name" required placeholder="e.g. John Doe" /></div>
          <div class="grid grid-3">
            <div class="form-group"><label class="form-label">Gender</label><select class="form-control form-select" v-model="form.gender"><option>Male</option><option>Female</option><option>Other</option></select></div>
            <div class="form-group"><label class="form-label">Age</label><input class="form-control" type="number" min="0" max="120" v-model.number="form.age" /></div>
            <div class="form-group"><label class="form-label">Blood</label><select class="form-control form-select" v-model="form.blood"><option>O+</option><option>O-</option><option>A+</option><option>A-</option><option>B+</option><option>B-</option><option>AB+</option><option>AB-</option></select></div>
          </div>
          <div class="grid grid-2">
            <div class="form-group"><label class="form-label">Phone</label><input class="form-control" v-model="form.phone" placeholder="+1 555 0000" /></div>
            <div class="form-group"><label class="form-label">Email</label><input class="form-control" type="email" v-model="form.email" placeholder="name@mail.com" /></div>
          </div>
          <div class="form-group"><label class="form-label">Address</label><textarea class="form-control" v-model="form.address" rows="2" placeholder="Street, city, country"></textarea></div>
          <div class="form-group"><label class="form-label">Allergies / Notes</label><textarea class="form-control" v-model="form.notes" rows="2" placeholder="Optional medical notes"></textarea></div>
          <div class="modal-foot">
            <button type="button" class="btn btn-outline" @click="reset">Clear</button>
            <button type="submit" class="btn btn-primary"><i class="bi bi-check2"></i> {{ editing ? 'Update' : 'Register' }}</button>
          </div>
        </form>
      </div>

      <div class="card">
        <div class="card-head"><div><h3>Patient list</h3><div class="sub">{{ reception.patients.length }} registered</div></div></div>
        <div class="toolbar" style="margin-bottom:0.9rem">
          <div class="search-bar"><i class="bi bi-search"></i><input class="form-control" v-model="search" placeholder="Search patients..." /></div>
        </div>
        <div class="pat-list">
          <div v-for="p in filtered" :key="p.id" class="pat-row" :class="{ active: editing===p.id }">
            <div class="avatar sm" style="background:var(--primary-gradient)">{{ initials(p.name) }}</div>
            <div class="pat-info">
              <div class="pat-name">{{ p.name }}</div>
              <div class="pat-sub">{{ p.gender }} · {{ p.age }}y · <span class="badge badge-danger" style="font-size:0.6rem">{{ p.blood }}</span></div>
            </div>
            <div class="row-actions">
              <button class="btn btn-ghost btn-sm" @click="openForm(p)"><i class="bi bi-pencil"></i></button>
              <button class="btn btn-ghost btn-sm" @click="book(p)"><i class="bi bi-calendar-plus"></i></button>
            </div>
          </div>
          <div v-if="!filtered.length" class="empty-state"><i class="bi bi-people"></i><p>No patients found</p></div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { reception, addPatient } from './data.js'

const router = useRouter()
const search = ref('')
const editing = ref(null)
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
}
function reset() {
  editing.value = null
  form.value = blank()
}
function save() {
  if (editing.value) {
    const i = reception.patients.findIndex((x) => x.id === editing.value)
    if (i > -1) reception.patients[i] = { ...reception.patients[i], ...form.value }
  } else {
    addPatient(form.value)
  }
  reset()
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

<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Suppliers</h1>
        <p class="page-subtitle">Manage vendors and procurement relationships.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openForm()"><i class="bi bi-plus-circle"></i> Add Supplier</button>
      </div>
    </div>

    <div class="sup-grid">
      <div v-for="s in pharmacy.suppliers" :key="s.id" class="sup-card card card-hover">
        <div class="sup-head">
          <div class="sup-avatar">{{ initials(s.name) }}</div>
          <div class="row-actions">
            <button class="btn btn-ghost btn-sm" @click="openForm(s)"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-ghost btn-sm" @click="remove(s)"><i class="bi bi-trash"></i></button>
          </div>
        </div>
        <h3 class="sup-name">{{ s.name }}</h3>
        <div class="sup-contact"><i class="bi bi-person"></i> {{ s.contact }}</div>
        <div class="sup-line"><i class="bi bi-telephone"></i> {{ s.phone }}</div>
        <div class="sup-line"><i class="bi bi-envelope"></i> {{ s.email }}</div>
        <div class="sup-stats">
          <div class="sup-stat"><span class="sup-val">{{ s.leadTime }}d</span><span class="sup-lbl">Lead time</span></div>
          <div class="sup-stat"><span class="sup-val">{{ s.reliability }}%</span><span class="sup-lbl">Reliability</span></div>
        </div>
        <div class="sup-rel"><span :class="s.reliability >= 95 ? 'badge badge-success' : s.reliability >= 88 ? 'badge badge-warning' : 'badge badge-danger'">{{ s.reliability >= 95 ? 'Excellent' : s.reliability >= 88 ? 'Good' : 'At risk' }}</span></div>
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit supplier' : 'Add supplier'">
      <form class="pharm-form" @submit.prevent="save">
        <div class="form-group"><label class="form-label">Company</label><input class="form-control" v-model="form.name" required /></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Contact</label><input class="form-control" v-model="form.contact" /></div>
          <div class="form-group"><label class="form-label">Phone</label><input class="form-control" v-model="form.phone" /></div>
        </div>
        <div class="form-group"><label class="form-label">Email</label><input class="form-control" type="email" v-model="form.email" /></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Lead time (days)</label><input class="form-control" type="number" min="0" v-model.number="form.leadTime" /></div>
          <div class="form-group"><label class="form-label">Reliability (%)</label><input class="form-control" type="number" min="0" max="100" v-model.number="form.reliability" /></div>
        </div>
      </form>
      <div class="modal-foot">
        <button class="btn btn-outline" @click="showForm=false">Cancel</button>
        <button class="btn btn-primary" @click="save"><i class="bi bi-check2"></i> Save</button>
      </div>
    </AppModal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import AppModal from '../../components/common/AppModal.vue'
import { pharmacy } from './data.js'

const showForm = ref(false)
const editing = ref(null)
const form = ref(blank())

function blank() {
  return { name: '', contact: '', phone: '', email: '', leadTime: 3, reliability: 90 }
}
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
function openForm(s) {
  editing.value = s ? s.id : null
  form.value = s ? { ...s } : blank()
  showForm.value = true
}
function save() {
  if (editing.value) {
    const i = pharmacy.suppliers.findIndex((x) => x.id === editing.value)
    if (i > -1) pharmacy.suppliers[i] = { ...pharmacy.suppliers[i], ...form.value }
  } else {
    const id = Math.max(0, ...pharmacy.suppliers.map((x) => x.id)) + 1
    pharmacy.suppliers.push({ id, ...form.value })
  }
  showForm.value = false
}
function remove(s) {
  if (confirm(`Remove ${s.name}?`)) pharmacy.suppliers = pharmacy.suppliers.filter((x) => x.id !== s.id)
}
</script>

<style scoped>
.sup-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.25rem;
}
.sup-card { padding: 1.25rem; }
.sup-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
.sup-avatar {
  width: 50px; height: 50px; border-radius: 14px;
  background: var(--primary-gradient); color: #fff;
  display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 1.1rem;
}
.sup-name { font-size: 1.05rem; margin-bottom: 0.4rem; }
.sup-contact { font-size: 0.85rem; color: var(--text); font-weight: 500; margin-bottom: 0.3rem; }
.sup-line { font-size: 0.8rem; color: var(--text-muted); margin-bottom: 0.25rem; }
.sup-contact i, .sup-line i { margin-right: 0.4rem; color: var(--gray-400); }
.sup-stats { display: flex; gap: 0.75rem; margin: 1rem 0 0.75rem; }
.sup-stat { flex: 1; background: var(--surface-2); border-radius: 10px; padding: 0.6rem; text-align: center; }
.sup-val { display: block; font-weight: 800; color: var(--text-strong); font-size: 1.05rem; }
.sup-lbl { font-size: 0.68rem; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.4px; }
.sup-rel { margin-top: 0.5rem; }

.pharm-form .form-group { margin-bottom: 0.9rem; }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

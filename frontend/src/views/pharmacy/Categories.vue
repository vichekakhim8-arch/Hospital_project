<template>
  <div class="page">
    <div class="page-header">
      <div class="page-heading">
        <h1 class="page-title">Categories</h1>
        <p class="page-subtitle">Organize medicines into clear therapeutic groups.</p>
      </div>
      <div class="page-actions">
        <button class="btn btn-primary" @click="openForm()"><i class="bi bi-plus-circle"></i> New Category</button>
      </div>
    </div>

    <div class="cat-grid">
      <div v-for="c in pharmacy.categories" :key="c.id" class="cat-card card card-hover">
        <div class="cat-top">
          <div class="cat-ic" :style="{background:c.color}"><i class="bi" :class="c.icon"></i></div>
          <div class="row-actions">
            <button class="btn btn-ghost btn-sm" @click="openForm(c)"><i class="bi bi-pencil"></i></button>
            <button class="btn btn-ghost btn-sm" @click="remove(c)"><i class="bi bi-trash"></i></button>
          </div>
        </div>
        <h3 class="cat-name">{{ c.name }}</h3>
        <div class="cat-count">{{ count(c.id) }} medicines</div>
        <div class="cat-bar"><span :style="{width: pct(c.id) + '%', background:c.color}"></span></div>
        <div class="cat-meta">Stock value <strong>{{ currency(value(c.id)) }}</strong></div>
      </div>
      <button class="cat-add card" @click="openForm()">
        <i class="bi bi-plus-lg"></i>
        <span>Add category</span>
      </button>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit category' : 'New category'">
      <form class="pharm-form" @submit.prevent="save">
        <div class="form-group"><label class="form-label">Name</label><input class="form-control" v-model="form.name" required placeholder="e.g. Antihistamines" /></div>
        <div class="grid grid-2">
          <div class="form-group"><label class="form-label">Icon class</label><input class="form-control" v-model="form.icon" placeholder="bi-capsule" /></div>
          <div class="form-group"><label class="form-label">Color</label><input class="form-control" type="color" v-model="form.color" /></div>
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
import { ref, computed } from 'vue'
import AppModal from '../../components/common/AppModal.vue'
import { pharmacy, currency } from './data.js'

const showForm = ref(false)
const editing = ref(null)
const form = ref({ name: '', icon: 'bi-capsule', color: '#2a7de1' })

const count = (id) => pharmacy.medicines.filter((m) => m.categoryId === id).length
const value = (id) => pharmacy.medicines.filter((m) => m.categoryId === id).reduce((s, m) => s + m.stock * m.cost, 0)
const maxCount = computed(() => Math.max(1, ...pharmacy.categories.map((c) => count(c.id))))
const pct = (id) => Math.round((count(id) / maxCount.value) * 100)

function openForm(c) {
  editing.value = c ? c.id : null
  form.value = c ? { ...c } : { name: '', icon: 'bi-capsule', color: '#2a7de1' }
  showForm.value = true
}
function save() {
  if (editing.value) {
    const i = pharmacy.categories.findIndex((x) => x.id === editing.value)
    if (i > -1) pharmacy.categories[i] = { ...pharmacy.categories[i], ...form.value }
  } else {
    const id = Math.max(0, ...pharmacy.categories.map((x) => x.id)) + 1
    pharmacy.categories.push({ id, ...form.value })
  }
  showForm.value = false
}
function remove(c) {
  if (count(c.id) > 0) { alert('Move or remove medicines in this category first.'); return }
  if (confirm(`Remove ${c.name}?`)) pharmacy.categories = pharmacy.categories.filter((x) => x.id !== c.id)
}
</script>

<style scoped>
.cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 1.25rem;
}
.cat-card { padding: 1.25rem; }
.cat-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem; }
.cat-ic { width: 48px; height: 48px; border-radius: 14px; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 1.4rem; box-shadow: 0 6px 16px rgba(0,0,0,0.12); }
.cat-name { font-size: 1.05rem; margin-bottom: 0.2rem; }
.cat-count { color: var(--text-muted); font-size: 0.82rem; margin-bottom: 0.8rem; }
.cat-bar { height: 8px; border-radius: 50px; background: var(--gray-100); overflow: hidden; margin-bottom: 0.7rem; }
.cat-bar span { display: block; height: 100%; border-radius: 50px; transition: width var(--transition); }
.cat-meta { font-size: 0.82rem; color: var(--text-muted); }
.cat-meta strong { color: var(--text-strong); }

.cat-add {
  border: 2px dashed var(--border);
  background: transparent;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 0.5rem; color: var(--text-muted); cursor: pointer; min-height: 180px;
  font-weight: 600; transition: all var(--transition);
}
.cat-add i { font-size: 1.6rem; }
.cat-add:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-soft); }

.pharm-form .form-group { margin-bottom: 0.9rem; }
.modal-foot { display: flex; justify-content: flex-end; gap: 0.5rem; margin-top: 1rem; }
</style>

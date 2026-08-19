<template>
  <div class="page">
    <PageHeader title="Categories" subtitle="Organize medicines into clear therapeutic groups.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-plus-circle" aria-hidden="true"></i> New Category</button>
      </template>
    </PageHeader>

    <div class="cat-grid">
      <div v-for="c in pharmacy.categories" :key="c.id" class="cat-card card card-hover">
        <div class="cat-top">
          <div class="cat-ic" :style="{background:c.color}"><i class="bi" :class="c.icon" aria-hidden="true"></i></div>
          <div class="row-actions">
            <IconButton icon="bi bi-pencil" label="Edit category" @click="openForm(c)" />
            <IconButton icon="bi bi-trash" label="Delete category" tone="danger" @click="remove(c)" />
          </div>
        </div>
        <h3 class="cat-name">{{ c.name }}</h3>
        <div class="cat-count">{{ count(c.id) }} medicines</div>
        <div class="cat-bar"><span :style="{width: pct(c.id) + '%', background:c.color}" aria-hidden="true"></span></div>
        <div class="cat-meta">Stock value <strong>{{ currency(value(c.id)) }}</strong></div>
      </div>
      <button class="cat-add card" type="button" @click="openForm()">
        <i class="bi bi-plus-lg" aria-hidden="true"></i>
        <span>Add category</span>
      </button>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit category' : 'New category'">
      <form novalidate>
        <div class="form-group">
          <label class="form-label" for="cat-name">Name</label>
          <input id="cat-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" placeholder="e.g. Antihistamines" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="cat-icon">Icon class</label>
            <input id="cat-icon" class="form-control" v-model="form.icon" placeholder="bi-capsule" />
          </div>
          <div class="form-group">
            <label class="form-label" for="cat-color">Color</label>
            <input id="cat-color" class="form-control" type="color" v-model="form.color" />
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Create' }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete category?"
      :message="`This will permanently delete the category ${deleteTarget?.name || ''}. This action cannot be undone.`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import IconButton from '../../components/common/IconButton.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import { pharmacy, currency } from './data.js'

const toast = useToast()

const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const errors = ref({})
const form = ref({ name: '', icon: 'bi-capsule', color: '#2a7de1' })

const count = (id) => pharmacy.medicines.filter((m) => m.categoryId === id).length
const value = (id) => pharmacy.medicines.filter((m) => m.categoryId === id).reduce((s, m) => s + m.stock * m.cost, 0)
const maxCount = computed(() => Math.max(1, ...pharmacy.categories.map((c) => count(c.id))))
const pct = (id) => Math.round((count(id) / maxCount.value) * 100)

function openForm(c) {
  editing.value = c ? c.id : null
  form.value = c ? { ...c } : { name: '', icon: 'bi-capsule', color: '#2a7de1' }
  errors.value = {}
  showForm.value = true
}

function save() {
  if (saving.value) return
  errors.value = {}
  if (!form.value.name.trim()) {
    errors.value.name = 'Category name is required'
    return
  }
  saving.value = true
  setTimeout(() => {
    if (editing.value) {
      const i = pharmacy.categories.findIndex((x) => x.id === editing.value)
      if (i > -1) pharmacy.categories[i] = { ...pharmacy.categories[i], ...form.value }
      toast.success('Category updated successfully')
    } else {
      const id = Math.max(0, ...pharmacy.categories.map((x) => x.id)) + 1
      pharmacy.categories.push({ id, ...form.value })
      toast.success('Category created successfully')
    }
    saving.value = false
    showForm.value = false
  }, 400)
}

function remove(c) {
  if (count(c.id) > 0) {
    toast.error('Move or remove medicines in this category first.')
    return
  }
  deleteTarget.value = c
  showDelete.value = true
}

function confirmDelete() {
  pharmacy.categories = pharmacy.categories.filter((x) => x.id !== deleteTarget.value.id)
  toast.success(`Category ${deleteTarget.value.name} deleted`)
  showDelete.value = false
  deleteTarget.value = null
}
</script>

<style scoped>
.cat-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(230px, 1fr));
  gap: 1rem;
}
.cat-card { padding: 1.1rem 1.25rem; }
.cat-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem; }
.cat-ic { width: 40px; height: 40px; border-radius: 12px; display: flex; align-items: center; justify-content: center; color: #fff; font-size: 1.15rem; box-shadow: 0 4px 12px rgba(0,0,0,0.12); }
.cat-name { font-size: 15px; margin-bottom: 2px; }
.cat-count { color: var(--text-muted); font-size: 12.5px; margin-bottom: 0.7rem; }
.cat-bar { height: 6px; border-radius: 50px; background: var(--gray-100); overflow: hidden; margin-bottom: 0.6rem; }
.cat-bar span { display: block; height: 100%; border-radius: 50px; transition: width var(--transition); }
.cat-meta { font-size: 12.5px; color: var(--text-muted); }
.cat-meta strong { color: var(--text-strong); }

.cat-add {
  border: 2px dashed var(--border);
  background: transparent;
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 0.5rem; color: var(--text-muted); cursor: pointer; min-height: 150px;
  font-weight: 600; transition: all var(--transition);
}
.cat-add i { font-size: 1.4rem; }
.cat-add:hover { border-color: var(--primary); color: var(--primary); background: var(--primary-soft); }
</style>

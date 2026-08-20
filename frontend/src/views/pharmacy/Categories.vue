<template>
  <div class="page">
    <PageHeader :title="t('pharmacy.categories.title')" :subtitle="t('pharmacy.categories.subtitle')">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-plus-circle" aria-hidden="true"></i> {{ t('pharmacy.categories.newCategory') }}</button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />
    <EmptyState v-else-if="!categories.length" icon="bi bi-tags" :title="t('pharmacy.categories.title')" message="Create your first category to organize medicines.">
      <button class="btn btn-outline btn-sm" type="button" @click="openForm()">{{ t('pharmacy.categories.addCategory') }}</button>
    </EmptyState>

    <div v-else class="cat-grid">
      <div v-for="c in categories" :key="c.id" class="cat-card card card-hover">
        <div class="cat-top">
          <div class="cat-ic" :style="{background:c.color || 'var(--primary)'}"><i class="bi" :class="c.icon || 'bi-tag'" aria-hidden="true"></i></div>
          <div class="row-actions">
            <IconButton icon="bi bi-pencil" :label="t('pharmacy.categories.editCategory')" @click="openForm(c)" />
            <IconButton icon="bi bi-trash" :label="t('pharmacy.categories.deleteCategory')" tone="danger" @click="remove(c)" />
          </div>
        </div>
        <h3 class="cat-name">{{ c.name }}</h3>
        <div class="cat-count">{{ t('pharmacy.categories.medicinesCount', { count: count(c.id) }) }}</div>
        <div class="cat-bar"><span :style="{width: pct(c.id) + '%', background:c.color || 'var(--primary)'}" aria-hidden="true"></span></div>
        <div class="cat-meta">{{ t('pharmacy.categories.stockValue') }} <strong>{{ value(c.id) }}</strong></div>
      </div>
      <button class="cat-add card" type="button" @click="openForm()">
        <i class="bi bi-plus-lg" aria-hidden="true"></i>
        <span>{{ t('pharmacy.categories.addCategory') }}</span>
      </button>
    </div>

    <AppModal v-model="showForm" :title="editing ? t('pharmacy.categories.editCategory') : t('pharmacy.categories.newCategory')">
      <form novalidate>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="form-group">
          <label class="form-label" for="cat-name">{{ t('pharmacy.categories.name') }}</label>
          <input id="cat-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" :placeholder="t('pharmacy.categories.namePlaceholder')" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="cat-icon">{{ t('pharmacy.categories.iconClass') }}</label>
            <input id="cat-icon" class="form-control" v-model="form.icon" placeholder="bi-capsule" />
          </div>
          <div class="form-group">
            <label class="form-label" for="cat-color">{{ t('pharmacy.categories.color') }}</label>
            <input id="cat-color" class="form-control" type="color" v-model="form.color" />
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">{{ t('pharmacy.categories.cancel') }}</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? t('pharmacy.categories.saveChanges') : t('pharmacy.categories.create') }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      :title="t('pharmacy.categories.deleteTitle')"
      :message="t('pharmacy.categories.deleteMessage', { name: deleteTarget?.name || '' })"
      :confirm-text="t('pharmacy.categories.deleteConfirm')"
      :loading="saving"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import IconButton from '../../components/common/IconButton.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getCategories, createCategory, updateCategory, deleteCategory, getMedicines } from '../../services/pharmacyService'
import { formatCurrency, toNumber } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'

const { t } = useI18n()
const toast = useToast()

const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const errors = ref({})
const form = ref({ name: '', icon: 'bi-capsule', color: '#0284c7' })

const loading = ref(false)
const error = ref('')
const categories = ref([])
const medicines = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    categories.value = toList(await getCategories())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
  try {
    medicines.value = toList(await getMedicines())
  } catch {
    medicines.value = []
  }
}

onMounted(fetchAll)

const catIdOf = (m) => m.category_id ?? m.categoryId ?? (typeof m.category === 'object' && m.category ? m.category.id : m.category)

const count = (id) => medicines.value.filter((m) => String(catIdOf(m)) === String(id)).length
const value = (id) => {
  const sum = medicines.value
    .filter((m) => String(catIdOf(m)) === String(id))
    .reduce((s, m) => s + toNumber(m.stock) * toNumber(m.cost), 0)
  return sum ? formatCurrency(sum) : '—'
}
const maxCount = computed(() => Math.max(1, ...categories.value.map((c) => count(c.id))))
const pct = (id) => Math.round((count(id) / maxCount.value) * 100)

function openForm(c) {
  editing.value = c ? c.id : null
  form.value = c ? { name: c.name || '', icon: c.icon || 'bi-tag', color: c.color || '#0284c7' } : { name: '', icon: 'bi-capsule', color: '#0284c7' }
  errors.value = {}
  showForm.value = true
}

async function save() {
  if (saving.value) return
  errors.value = {}
  if (!form.value.name.trim()) {
    errors.value.name = t('pharmacy.categories.nameRequired')
    return
  }
  saving.value = true
  try {
    const payload = { name: form.value.name.trim(), icon: form.value.icon || 'bi-tag', color: form.value.color || '#0284c7' }
    if (editing.value) {
      await updateCategory(editing.value, payload)
      toast.success(t('pharmacy.categories.updatedSuccess'))
    } else {
      await createCategory(payload)
      toast.success(t('pharmacy.categories.createdSuccess'))
    }
    showForm.value = false
    await fetchAll()
  } catch (e) {
    if (e.status === 422 && e.errors) errors.value = mapServerErrors(e.errors)
    else errors.value = { form: e.message }
  } finally {
    saving.value = false
  }
}

function remove(c) {
  if (count(c.id) > 0) {
    toast.error(t('pharmacy.categories.moveOrRemoveFirst'))
    return
  }
  deleteTarget.value = c
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value || saving.value) return
  saving.value = true
  try {
    await deleteCategory(deleteTarget.value.id)
    toast.success(t('pharmacy.categories.deletedSuccess', { name: deleteTarget.value.name }))
    showDelete.value = false
    deleteTarget.value = null
    await fetchAll()
  } catch (e) {
    toast.error(e.message)
  } finally {
    saving.value = false
  }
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

.form-error {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  background: var(--danger-soft);
  color: var(--danger);
  border-radius: var(--radius-sm);
  padding: 0.6rem 0.8rem;
  font-size: 13px;
  margin-bottom: 0.9rem;
}
</style>
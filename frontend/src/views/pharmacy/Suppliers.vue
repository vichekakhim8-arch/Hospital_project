<template>
  <div class="page">
    <PageHeader title="Suppliers" subtitle="Manage vendors and procurement relationships.">
      <template #actions>
        <button class="btn btn-primary" type="button" @click="openForm()"><i class="bi bi-plus-circle" aria-hidden="true"></i> Add Supplier</button>
      </template>
    </PageHeader>

    <LoadingState v-if="loading" :rows="5" />
    <ErrorState v-else-if="error" :message="error" @retry="fetchAll" />
    <EmptyState v-else-if="!suppliers.length" icon="bi bi-truck" title="No suppliers yet" message="Add your first supplier to start managing vendors.">
      <button class="btn btn-outline btn-sm" type="button" @click="openForm()">Add Supplier</button>
    </EmptyState>

    <div v-else class="sup-grid">
      <div v-for="s in suppliers" :key="s.id" class="sup-card card card-hover">
        <div class="sup-head">
          <div class="sup-avatar">{{ initials(s.name) }}</div>
          <div class="row-actions">
            <IconButton icon="bi bi-pencil" label="Edit supplier" @click="openForm(s)" />
            <IconButton icon="bi bi-trash" label="Delete supplier" tone="danger" @click="remove(s)" />
          </div>
        </div>
        <h3 class="sup-name">{{ s.name }}</h3>
        <div class="sup-contact"><i class="bi bi-person" aria-hidden="true"></i> {{ s.contact }}</div>
        <div class="sup-line"><i class="bi bi-telephone" aria-hidden="true"></i> {{ s.phone }}</div>
        <div class="sup-line"><i class="bi bi-envelope" aria-hidden="true"></i> {{ s.email }}</div>
        <div class="sup-stats">
          <div class="sup-stat"><span class="sup-val">{{ s.leadTime }}d</span><span class="sup-lbl">Lead time</span></div>
          <div class="sup-stat"><span class="sup-val">{{ s.reliability }}%</span><span class="sup-lbl">Reliability</span></div>
        </div>
        <div class="sup-rel"><span :class="s.reliability >= 95 ? 'badge badge-success' : s.reliability >= 88 ? 'badge badge-warning' : 'badge badge-danger'">{{ s.reliability >= 95 ? 'Excellent' : s.reliability >= 88 ? 'Good' : 'At risk' }}</span></div>
      </div>
    </div>

    <AppModal v-model="showForm" :title="editing ? 'Edit supplier' : 'Add supplier'">
      <form novalidate>
        <div v-if="errors.form" class="form-error"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.form }}</div>
        <div class="form-group">
          <label class="form-label" for="sup-name">Company</label>
          <input id="sup-name" class="form-control" :class="{ 'is-invalid': errors.name }" v-model="form.name" />
          <div v-if="errors.name" class="invalid-feedback"><i class="bi bi-exclamation-circle" aria-hidden="true"></i> {{ errors.name }}</div>
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="sup-contact">Contact</label>
            <input id="sup-contact" class="form-control" v-model="form.contact" />
          </div>
          <div class="form-group">
            <label class="form-label" for="sup-phone">Phone</label>
            <input id="sup-phone" class="form-control" v-model="form.phone" />
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="sup-email">Email</label>
          <input id="sup-email" class="form-control" type="email" v-model="form.email" />
        </div>
        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="sup-lead">Lead time (days)</label>
            <input id="sup-lead" class="form-control" type="number" min="0" v-model.number="form.leadTime" />
          </div>
          <div class="form-group">
            <label class="form-label" for="sup-rel">Reliability (%)</label>
            <input id="sup-rel" class="form-control" type="number" min="0" max="100" v-model.number="form.reliability" />
          </div>
        </div>
      </form>
      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showForm = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="save" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          {{ editing ? 'Save Changes' : 'Add Supplier' }}
        </button>
      </template>
    </AppModal>

    <ConfirmDialog
      v-model="showDelete"
      title="Delete supplier?"
      :message="`This will permanently remove ${deleteTarget?.name || 'this supplier'} from your vendor list. This action cannot be undone.`"
      confirm-text="Delete"
      :loading="saving"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import IconButton from '../../components/common/IconButton.vue'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getSuppliers, createSupplier, updateSupplier, deleteSupplier } from '../../services/pharmacyService'
import { getInitials, toNumber } from '../../utils/formatters.js'
import { mapServerErrors } from '../../utils/validators.js'

const toast = useToast()

const showForm = ref(false)
const editing = ref(null)
const saving = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)
const errors = ref({})
const form = ref(blank())

const loading = ref(false)
const error = ref('')
const suppliers = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchAll() {
  loading.value = true
  error.value = ''
  try {
    suppliers.value = toList(await getSuppliers())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchAll)

function blank() {
  return { name: '', contact: '', phone: '', email: '', leadTime: 3, reliability: 90 }
}
const initials = (n) => getInitials(n)

function openForm(s) {
  editing.value = s ? s.id : null
  form.value = s
    ? { name: s.name || '', contact: s.contact || '', phone: s.phone || '', email: s.email || '', leadTime: toNumber(s.leadTime), reliability: toNumber(s.reliability) }
    : blank()
  errors.value = {}
  showForm.value = true
}

async function save() {
  if (saving.value) return
  errors.value = {}
  if (!form.value.name.trim()) {
    errors.value.name = 'Company name is required'
    return
  }
  saving.value = true
  try {
    const payload = {
      name: form.value.name.trim(),
      contact: form.value.contact || '',
      phone: form.value.phone || '',
      email: form.value.email || '',
      lead_time: form.value.leadTime ?? 0,
      reliability: form.value.reliability ?? 0,
    }
    if (editing.value) {
      await updateSupplier(editing.value, payload)
      toast.success('Supplier updated successfully')
    } else {
      await createSupplier(payload)
      toast.success('Supplier added successfully')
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

function remove(s) {
  deleteTarget.value = s
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value || saving.value) return
  saving.value = true
  try {
    await deleteSupplier(deleteTarget.value.id)
    toast.success(`Supplier ${deleteTarget.value.name} deleted`)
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
.sup-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(270px, 1fr));
  gap: 1rem;
}
.sup-card { padding: 1.1rem 1.25rem; }
.sup-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.85rem; }
.sup-avatar {
  width: 42px; height: 42px; border-radius: 12px;
  background: var(--primary-gradient); color: #fff;
  display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px;
}
.sup-name { font-size: 15px; margin-bottom: 0.35rem; }
.sup-contact { font-size: 13px; color: var(--text); font-weight: 500; margin-bottom: 0.25rem; }
.sup-line { font-size: 12.5px; color: var(--text-muted); margin-bottom: 0.2rem; }
.sup-contact i, .sup-line i { margin-right: 0.4rem; color: var(--gray-400); }
.sup-stats { display: flex; gap: 0.65rem; margin: 0.85rem 0 0.65rem; }
.sup-stat { flex: 1; background: var(--surface-2); border-radius: 8px; padding: 0.5rem; text-align: center; }
.sup-val { display: block; font-weight: 800; color: var(--text-strong); font-size: 15px; }
.sup-lbl { font-size: 10.5px; color: var(--text-muted); text-transform: uppercase; letter-spacing: 0.4px; }
.sup-rel { margin-top: 0.4rem; }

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
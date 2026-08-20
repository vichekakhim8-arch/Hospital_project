<template>
  <div class="page">
    <PageHeader title="My Profile" subtitle="View and manage your personal information." />

    <LoadingState v-if="patientStore.loading && !patientStore.profile" text="Loading your profile…" :rows="4" />

    <template v-else>
      <div class="card profile-hero">
        <div class="avatar lg ring">{{ getInitials(profile?.name) }}</div>
        <div class="profile-id">
          <div class="profile-name">{{ profile?.name || 'Patient' }}</div>
          <div class="profile-meta"><i class="bi bi-person-vcard" aria-hidden="true"></i> Patient #{{ profile?.patient_number || '—' }}</div>
          <div class="profile-meta"><i class="bi bi-envelope" aria-hidden="true"></i> {{ profile?.email || '—' }}</div>
        </div>
        <div class="profile-side">
          <span class="badge" :class="statusBadge(profile?.status)">{{ profile?.status || '—' }}</span>
          <span class="profile-registered"><i class="bi bi-calendar3" aria-hidden="true"></i> Registered {{ formatDate(profile?.created_at) }}</span>
        </div>
      </div>

      <form class="card card-pad" @submit.prevent="saveProfile" novalidate>
        <h3 class="form-section-title"><i class="bi bi-person-gear" aria-hidden="true"></i> Personal Information</h3>

        <div class="grid grid-3">
          <div class="form-group">
            <label class="form-label" for="p-name">Full name</label>
            <input id="p-name" class="form-control" v-model="form.name" placeholder="Your full name" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-phone">Phone</label>
            <input id="p-phone" class="form-control" v-model="form.phone" placeholder="+855 12 345 678" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-dob">Date of birth</label>
            <input id="p-dob" class="form-control" type="date" v-model="form.date_of_birth" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-gender">Gender</label>
            <select id="p-gender" class="form-select" v-model="form.gender">
              <option value="">—</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="p-blood">Blood type</label>
            <select id="p-blood" class="form-select" v-model="form.blood_type">
              <option value="">—</option>
              <option v-for="b in bloodTypes" :key="b" :value="b">{{ b }}</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="p-weight">Weight (kg)</label>
            <input id="p-weight" class="form-control" type="number" step="0.1" min="0" v-model="form.weight" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-height">Height (cm)</label>
            <input id="p-height" class="form-control" type="number" step="0.1" min="0" v-model="form.height" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-insurance">Insurance number</label>
            <input id="p-insurance" class="form-control" v-model="form.insurance_number" placeholder="Insurance policy number" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-emergency">Emergency contact</label>
            <input id="p-emergency" class="form-control" v-model="form.emergency_contact" placeholder="Name and phone" />
          </div>
        </div>

        <div class="divider"></div>

        <div class="grid grid-2">
          <div class="form-group">
            <label class="form-label" for="p-address">Address</label>
            <input id="p-address" class="form-control" v-model="form.address" placeholder="Street, City" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-allergies">Allergies</label>
            <input id="p-allergies" class="form-control" v-model="form.allergies" placeholder="e.g. Penicillin" />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label" for="p-notes">Notes</label>
          <textarea id="p-notes" class="form-control" rows="3" v-model="form.notes" placeholder="Additional notes for your care team"></textarea>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="saving">
            <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
            <i v-else class="bi bi-check2" aria-hidden="true"></i>
            Save Changes
          </button>
        </div>
      </form>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { usePatientStore } from '../../stores/patientStore'
import { getInitials, formatDate } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import LoadingState from '../../components/common/LoadingState.vue'

const toast = useToast()
const patientStore = usePatientStore()

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']
const saving = ref(false)
const form = ref(blankForm())

const profile = computed(() => patientStore.profile || null)

const statusBadge = (s) =>
  ({ active: 'badge-success', inactive: 'badge-muted', admitted: 'badge-info', discharged: 'badge-muted' }[s] || 'badge-muted')

function blankForm() {
  return {
    name: '',
    phone: '',
    date_of_birth: '',
    gender: '',
    blood_type: '',
    address: '',
    emergency_contact: '',
    weight: '',
    height: '',
    allergies: '',
    insurance_number: '',
    notes: '',
  }
}

function fillForm(p) {
  form.value = {
    name: p.name || '',
    phone: p.phone || '',
    date_of_birth: p.date_of_birth || '',
    gender: p.gender || '',
    blood_type: p.blood_type || '',
    address: p.address || '',
    emergency_contact: p.emergency_contact || '',
    weight: p.weight ?? '',
    height: p.height ?? '',
    allergies: p.allergies || '',
    insurance_number: p.insurance_number || '',
    notes: p.notes || '',
  }
}

async function saveProfile() {
  if (saving.value) return
  saving.value = true
  try {
    const payload = { ...form.value }
    Object.keys(payload).forEach((key) => {
      if (payload[key] === '' || payload[key] === null) delete payload[key]
    })
    await patientStore.editProfile(payload)
    toast.success('Profile updated successfully')
  } catch (error) {
    toast.error(error.message)
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  try {
    const profile = await patientStore.fetchProfile()
    if (profile) fillForm(profile)
  } catch (error) {
    toast.error(error.message)
  }
})
</script>

<style scoped>
.profile-hero {
  display: flex;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
  padding: 1.25rem 1.5rem;
  margin-bottom: 1rem;
}

.profile-id {
  flex: 1;
  min-width: 200px;
}

.profile-name {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-strong);
}

.profile-meta {
  font-size: 13px;
  color: var(--text-secondary);
  display: flex;
  align-items: center;
  gap: 0.35rem;
  margin-top: 2px;
}

.profile-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.profile-registered {
  font-size: 12px;
  color: var(--text-muted);
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
}

.form-section-title {
  font-size: 15px;
  font-weight: 700;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-strong);
}

.form-section-title i {
  color: var(--primary);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.5rem;
  padding-top: 0.5rem;
}
</style>

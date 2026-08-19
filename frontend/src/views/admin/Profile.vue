<template>
  <div class="page">
    <div class="split-2">
      <!-- Profile card -->
      <div class="card card-pad">
        <div class="profile-head">
          <div class="avatar lg ring">JD</div>
          <div class="text-center" style="margin-top: 0.9rem">
            <div class="strong" style="font-size: 18px">Dr. John Doe</div>
            <div class="muted" style="font-size: 13px">Administrator</div>
            <div class="mt-3"><span class="badge badge-success"><i class="bi bi-patch-check" aria-hidden="true"></i> Verified</span></div>
          </div>
        </div>
        <hr class="divider" />
        <div class="info-row"><i class="bi bi-envelope" aria-hidden="true"></i><span>john.doe@smarthospital.com</span></div>
        <div class="info-row"><i class="bi bi-telephone" aria-hidden="true"></i><span>+1 555 0000</span></div>
        <div class="info-row"><i class="bi bi-geo-alt" aria-hidden="true"></i><span>Medical City, Ward A</span></div>
        <div class="info-row"><i class="bi bi-calendar" aria-hidden="true"></i><span>Joined Jan 2024</span></div>
        <hr class="divider" />
        <button class="btn btn-primary btn-block" type="button" @click="openEdit">
          <i class="bi bi-pencil-square" aria-hidden="true"></i>
          Edit Profile
        </button>
      </div>

      <!-- Tabs / details -->
      <div class="card card-pad">
        <div class="tabs" style="margin-bottom: 1.25rem" role="tablist" aria-label="Profile sections">
          <button class="tab" :class="{ active: activeTab === 'about' }" type="button" @click="activeTab = 'about'"><i class="bi bi-person" aria-hidden="true"></i> About</button>
          <button class="tab" :class="{ active: activeTab === 'security' }" type="button" @click="activeTab = 'security'"><i class="bi bi-shield-lock" aria-hidden="true"></i> Security</button>
          <button class="tab" :class="{ active: activeTab === 'activity' }" type="button" @click="activeTab = 'activity'"><i class="bi bi-activity" aria-hidden="true"></i> Activity</button>
        </div>

        <!-- About -->
        <div v-show="activeTab === 'about'">
          <div class="form-group">
            <label class="form-label" for="p-name">Full Name</label>
            <input id="p-name" class="form-control" v-model="profile.name" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-specialization">Specialization</label>
            <input id="p-specialization" class="form-control" v-model="profile.specialization" />
          </div>
          <div class="form-group">
            <label class="form-label" for="p-bio">Bio</label>
            <textarea id="p-bio" class="form-control" rows="3" v-model="profile.bio"></textarea>
          </div>
          <label class="toggle-row" style="border: none; padding-top: 0">
            <div><div class="strong">Email Notifications</div><div class="muted" style="font-size: 13px">Receive account alerts via email</div></div>
            <label class="switch"><input type="checkbox" v-model="profile.emailNotifications" /><span class="slider"></span></label>
          </label>
          <button class="btn btn-outline btn-block mt-3" type="button" @click="saveProfile" :disabled="saving">
            <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
            <i v-else class="bi bi-check2" aria-hidden="true"></i>
            Save Changes
          </button>
        </div>

        <!-- Security -->
        <div v-show="activeTab === 'security'">
          <div class="form-group">
            <label class="form-label" for="p-current">Current Password</label>
            <input id="p-current" class="form-control" type="password" v-model="passForm.current" autocomplete="current-password" />
          </div>
          <div class="grid grid-2">
            <div class="form-group">
              <label class="form-label" for="p-new">New Password</label>
              <input id="p-new" class="form-control" type="password" v-model="passForm.next" autocomplete="new-password" />
            </div>
            <div class="form-group">
              <label class="form-label" for="p-confirm">Confirm Password</label>
              <input id="p-confirm" class="form-control" type="password" v-model="passForm.confirm" autocomplete="new-password" />
            </div>
          </div>
          <button class="btn btn-primary" type="button" @click="changePassword" :disabled="saving">
            <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
            <i v-else class="bi bi-key" aria-hidden="true"></i>
            Update Password
          </button>
        </div>

        <!-- Activity -->
        <div v-show="activeTab === 'activity'">
          <div class="activity-list">
            <div v-for="a in activities" :key="a.id" class="activity-item">
              <div class="activity-dot" :style="{ background: a.color }" aria-hidden="true"><i :class="a.icon"></i></div>
              <div class="activity-body">
                <div class="activity-title">{{ a.text }}</div>
                <div class="muted activity-time">{{ a.time }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit profile modal -->
    <AppModal v-model="showEdit" title="Edit Profile">
      <div class="form-group">
        <label class="form-label" for="e-name">Full Name</label>
        <input id="e-name" class="form-control" v-model="editForm.name" />
      </div>
      <div class="form-group">
        <label class="form-label" for="e-email">Email</label>
        <input id="e-email" class="form-control" type="email" v-model="editForm.email" />
      </div>
      <div class="form-group">
        <label class="form-label" for="e-phone">Phone</label>
        <input id="e-phone" class="form-control" v-model="editForm.phone" />
      </div>
      <div class="form-group">
        <label class="form-label" for="e-location">Location</label>
        <input id="e-location" class="form-control" v-model="editForm.location" />
      </div>

      <template #footer>
        <button type="button" class="btn btn-ghost" @click="showEdit = false" :disabled="saving">Cancel</button>
        <button type="button" class="btn btn-primary" @click="confirmEdit" :disabled="saving">
          <span v-if="saving" class="btn-spinner" aria-hidden="true"></span>
          <i v-else class="bi bi-check2" aria-hidden="true"></i>
          Save Profile
        </button>
      </template>
    </AppModal>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useToast } from 'vue-toastification'
import AppModal from '../../components/common/AppModal.vue'

const toast = useToast()

const activeTab = ref('about')
const saving = ref(false)
const showEdit = ref(false)

const profile = reactive({
  name: 'Dr. John Doe',
  specialization: 'Hospital Administration',
  bio: 'Administrator overseeing daily operations, staff coordination and system configuration for Smart Hospital.',
  emailNotifications: true,
})

const editForm = reactive({
  name: 'Dr. John Doe',
  email: 'john.doe@smarthospital.com',
  phone: '+1 555 0000',
  location: 'Medical City, Ward A',
})

const passForm = reactive({ current: '', next: '', confirm: '' })

const activities = [
  { id: 1, text: 'Logged in from a new device (Chrome · Windows)', time: 'Today, 08:45', icon: 'bi bi-laptop', color: 'var(--primary)' },
  { id: 2, text: 'Updated role permissions for Billing Officer', time: 'Yesterday, 16:20', icon: 'bi bi-shield-lock', color: 'var(--purple)' },
  { id: 3, text: 'Exported monthly revenue report', time: 'Yesterday, 11:05', icon: 'bi bi-file-earmark-arrow-down', color: 'var(--success)' },
  { id: 4, text: 'Changed account password', time: 'Aug 12, 09:30', icon: 'bi bi-key', color: 'var(--warning)' },
  { id: 5, text: 'Invited 3 new staff members', time: 'Aug 10, 14:12', icon: 'bi bi-person-plus', color: 'var(--info)' },
]

function openEdit() {
  editForm.name = profile.name
  showEdit.value = true
}

function confirmEdit() {
  if (saving.value) return
  saving.value = true
  setTimeout(() => {
    profile.name = editForm.name
    saving.value = false
    showEdit.value = false
    toast.success('Profile updated successfully')
  }, 400)
}

function saveProfile() {
  if (saving.value) return
  saving.value = true
  setTimeout(() => {
    saving.value = false
    toast.success('Profile saved successfully')
  }, 400)
}

function changePassword() {
  if (saving.value) return
  if (!passForm.current) {
    toast.error('Enter your current password')
    return
  }
  if (passForm.next.length < 8) {
    toast.error('New password must be at least 8 characters')
    return
  }
  if (passForm.next !== passForm.confirm) {
    toast.error('Passwords do not match')
    return
  }
  saving.value = true
  setTimeout(() => {
    passForm.current = ''
    passForm.next = ''
    passForm.confirm = ''
    saving.value = false
    toast.success('Password updated successfully')
  }, 400)
}
</script>

<style scoped>
.profile-head {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.45rem 0;
  color: var(--text-muted);
  font-size: 14px;
}

.info-row i {
  color: var(--primary);
  font-size: 1.05rem;
}

.text-center {
  text-align: center;
}

.activity-list {
  display: flex;
  flex-direction: column;
}

.activity-item {
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
  padding: 0.65rem 0;
  border-bottom: 1px solid var(--gray-100);
}

.activity-item:last-child {
  border-bottom: 0;
}

.activity-dot {
  width: 34px;
  height: 34px;
  min-width: 34px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 0.95rem;
}

.activity-body {
  min-width: 0;
}

.activity-title {
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-strong);
}

.activity-time {
  font-size: 12px;
  margin-top: 2px;
}
</style>
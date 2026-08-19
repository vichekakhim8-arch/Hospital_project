<template>
  <div class="page">
    <PageHeader title="Notifications" subtitle="Your alerts and system messages.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="markAllRead">
          <i class="bi bi-check2-all" aria-hidden="true"></i>
          Mark all read
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-notifications-card-order" />

    <!-- List -->
    <div class="card">
      <div v-if="notifications.length" class="list">
        <div class="notif" v-for="n in notifications" :key="n.id" :class="{ unread: !n.read }">
          <div class="notif-icon" :class="n.type"><i :class="n.icon" aria-hidden="true"></i></div>
          <button class="notif-body" type="button" @click="markRead(n)" :aria-label="`Mark ${n.title} as read`">
            <div class="notif-title">{{ n.title }}</div>
            <div class="notif-text">{{ n.text }}</div>
            <div class="notif-time"><i class="bi bi-clock" aria-hidden="true"></i> {{ n.time }}</div>
          </button>
          <span v-if="!n.read" class="dot" aria-hidden="true"></span>
          <IconButton icon="bi bi-x-lg" label="Delete notification" tone="danger" @click="openDelete(n)" />
        </div>
      </div>
      <div v-else class="empty-state">
        <i class="bi bi-bell" aria-hidden="true"></i>
        <h4>No notifications</h4>
        <p>You're all caught up.</p>
      </div>
    </div>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete notification?"
      :message="`This will permanently delete the notification: ${deleteTarget?.title || ''}`"
      confirm-text="Delete"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import IconButton from '../../components/common/IconButton.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'

const toast = useToast()

const showDelete = ref(false)
const deleteTarget = ref(null)

const notifications = ref([
  { id: 1, type: 'appointment', icon: 'bi bi-calendar-check', title: 'New appointment booked', text: 'Sarah Johnson scheduled with Dr. John Doe at 09:30.', time: '10 min ago', read: false },
  { id: 2, type: 'lab', icon: 'bi bi-flask', title: 'Lab results ready', text: 'CBC results for Emily Davis are available.', time: '1 hour ago', read: false },
  { id: 3, type: 'billing', icon: 'bi bi-receipt', title: 'Payment received', text: 'Invoice #INV-1042 paid via Card ($320).', time: '2 hours ago', read: true },
  { id: 4, type: 'system', icon: 'bi bi-gear', title: 'System maintenance', text: 'Scheduled downtime on Sunday 02:00–03:00 UTC.', time: '5 hours ago', read: true },
  { id: 5, type: 'message', icon: 'bi bi-envelope', title: 'New message', text: 'Dr. Maria Garcia sent you a message.', time: 'Yesterday', read: true },
])

const markRead = (n) => {
  if (n.read) return
  n.read = true
  toast.success('Notification marked as read')
}

const markAllRead = () => {
  const unread = notifications.value.filter((n) => !n.read).length
  if (!unread) {
    toast.info('No unread notifications')
    return
  }
  notifications.value.forEach((n) => (n.read = true))
  toast.success(`Marked ${unread} notification${unread > 1 ? 's' : ''} as read`)
}

function openDelete(n) {
  deleteTarget.value = n
  showDelete.value = true
}

function confirmDelete() {
  notifications.value = notifications.value.filter((x) => x.id !== deleteTarget.value.id)
  toast.success('Notification deleted')
  showDelete.value = false
  deleteTarget.value = null
}

const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length)
const readCount = computed(() => notifications.value.filter((n) => n.read).length)

const metricCards = computed(() => [
  { id: 'unread', label: 'Unread', value: unreadCount.value, icon: 'bi bi-bell', color: 'var(--primary)' },
  { id: 'total-notifications', label: 'Total Notifications', value: notifications.value.length, icon: 'bi bi-bell-fill', color: 'var(--purple)' },
  { id: 'read', label: 'Read', value: readCount.value, icon: 'bi bi-check2-all', color: 'var(--success)' },
])
</script>

<style scoped>
.list {
  display: flex;
  flex-direction: column;
}

.notif {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  padding: 0.85rem 1.25rem;
  border-bottom: 1px solid var(--border);
  position: relative;
  transition: background var(--transition);
}

.notif:hover {
  background: var(--surface-2);
}

.notif.unread {
  background: var(--primary-soft);
}

.notif-icon {
  width: 38px;
  height: 38px;
  min-width: 38px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 1.05rem;
}

.notif-icon.appointment { background: var(--primary); }
.notif-icon.lab { background: var(--purple); }
.notif-icon.billing { background: var(--success); }
.notif-icon.system { background: var(--gray-500); }
.notif-icon.message { background: var(--info); }

.notif-body {
  flex: 1;
  min-width: 0;
  background: transparent;
  border: 0;
  padding: 0;
  text-align: left;
  cursor: pointer;
  font-family: inherit;
}

.notif-title {
  font-weight: 600;
  color: var(--text-strong);
  font-size: 13.5px;
}

.notif-text {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 1px;
}

.notif-time {
  font-size: 12px;
  color: var(--gray-400);
  margin-top: 0.25rem;
  display: flex;
  align-items: center;
  gap: 0.3rem;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--primary);
  flex-shrink: 0;
}
</style>

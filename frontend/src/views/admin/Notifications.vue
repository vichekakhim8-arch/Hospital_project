<template>
  <div class="page">
    <PageHeader title="Notifications" subtitle="Your alerts and system messages.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="markAllRead" :disabled="loading">
          <i class="bi bi-check2-all" aria-hidden="true"></i>
          Mark all read
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-notifications-card-order" />

    <!-- List -->
    <div class="card">
      <LoadingState v-if="loading" :rows="5" />
      <ErrorState v-else-if="error" :message="error" @retry="fetchNotifications" />
      <div v-else-if="notifications.length" class="list">
        <div class="notif" v-for="n in notifications" :key="n.id" :class="{ unread: !isRead(n) }">
          <div class="notif-icon" :class="typeOf(n)"><i :class="iconOf(n)" aria-hidden="true"></i></div>
          <button class="notif-body" type="button" @click="markRead(n)" :aria-label="`Mark ${titleOf(n)} as read`">
            <div class="notif-title">{{ titleOf(n) }}</div>
            <div class="notif-text">{{ textOf(n) }}</div>
            <div class="notif-time"><i class="bi bi-clock" aria-hidden="true"></i> {{ timeOf(n) }}</div>
          </button>
          <span v-if="!isRead(n)" class="dot" aria-hidden="true"></span>
          <IconButton icon="bi bi-x-lg" label="Delete notification" tone="danger" @click="openDelete(n)" />
        </div>
      </div>
      <EmptyState v-else icon="bi bi-bell" title="No notifications" message="You're all caught up." />
    </div>

    <!-- Delete confirmation -->
    <ConfirmDialog
      v-model="showDelete"
      title="Delete notification?"
      :message="`This will permanently delete the notification: ${deleteTarget ? titleOf(deleteTarget) : ''}`"
      confirm-text="Delete"
      :loading="deleting"
      @confirm="confirmDelete"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import IconButton from '../../components/common/IconButton.vue'
import ConfirmDialog from '../../components/common/ConfirmDialog.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import ErrorState from '../../components/common/ErrorState.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import { getNotifications, markAsRead, markAllAsRead, deleteNotification } from '../../services/notificationService'

const toast = useToast()

const loading = ref(false)
const error = ref('')
const deleting = ref(false)
const showDelete = ref(false)
const deleteTarget = ref(null)

const notifications = ref([])

function toList(res) {
  const list = res?.data ?? res?.items ?? res ?? []
  return Array.isArray(list) ? list : []
}

async function fetchNotifications() {
  loading.value = true
  error.value = ''
  try {
    notifications.value = toList(await getNotifications())
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

onMounted(fetchNotifications)

const typeOf = (n) => n.type || n.category || 'system'
const titleOf = (n) => n.title || n.heading || 'Notification'
const textOf = (n) => n.text || n.message || n.body || ''
const timeOf = (n) => n.time || n.created_at || n.createdAt || '–'
const isRead = (n) => Boolean(n.read ?? n.is_read ?? n.read_at)

const iconOf = (n) => {
  if (n.icon) return n.icon
  const icons = {
    appointment: 'bi bi-calendar-check',
    lab: 'bi bi-flask',
    billing: 'bi bi-receipt',
    system: 'bi bi-gear',
    message: 'bi bi-envelope',
  }
  return icons[typeOf(n)] || 'bi bi-bell'
}

const markRead = async (n) => {
  if (isRead(n)) return
  try {
    await markAsRead(n.id)
  } catch (e) {
    toast.error(e.message)
    return
  }
  n.read = true
  toast.success('Notification marked as read')
}

const markAllRead = async () => {
  if (!unreadCount.value) {
    toast.info('No unread notifications')
    return
  }
  try {
    await markAllAsRead()
  } catch (e) {
    toast.error(e.message)
    return
  }
  notifications.value.forEach((n) => (n.read = true))
  toast.success(`Marked ${unreadCount.value} notification${unreadCount.value > 1 ? 's' : ''} as read`)
}

function openDelete(n) {
  deleteTarget.value = n
  showDelete.value = true
}

async function confirmDelete() {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    await deleteNotification(deleteTarget.value.id)
    notifications.value = notifications.value.filter((x) => x.id !== deleteTarget.value.id)
    toast.success('Notification deleted')
    showDelete.value = false
    deleteTarget.value = null
  } catch (e) {
    toast.error(e.message)
  } finally {
    deleting.value = false
  }
}

const unreadCount = computed(() => notifications.value.filter((n) => !isRead(n)).length)
const readCount = computed(() => notifications.value.filter((n) => isRead(n)).length)

const metricCards = computed(() => [
  { id: 'unread', label: 'Unread', value: unreadCount.value, icon: 'bi bi-bell', color: 'var(--primary)' },
  { id: 'total-notifications', label: 'Total Notifications', value: notifications.value.length, icon: 'bi bi-bell-fill', color: 'var(--teal)' },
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
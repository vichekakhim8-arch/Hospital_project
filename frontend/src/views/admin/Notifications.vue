<template>
  <div class="page">
    <PageHeader title="Notifications" subtitle="System alerts, updates and activity.">
      <template #actions>
        <button class="btn btn-outline" type="button" @click="markAll" :disabled="notificationStore.loading">
          <i class="bi bi-check2-all" aria-hidden="true"></i>
          Mark All Read
        </button>
      </template>
    </PageHeader>

    <!-- Stat strip -->
    <DraggableStatGrid :cards="metricCards" storage-key="admin-notifications-card-order" />

    <!-- Toolbar -->
    <div class="toolbar">
      <SearchInput v-model="search" placeholder="Search notifications…" label="Search notifications" />
      <select class="form-select" v-model="filterType" aria-label="Filter by type" @change="onFilterChange">
        <option value="">All Types</option>
        <option v-for="t in typeOptions" :key="t" :value="t">{{ statusLabel(t) }}</option>
      </select>
      <button v-if="hasActiveFilters" class="reset-filters" type="button" @click="resetFilters">
        <i class="bi bi-x-circle" aria-hidden="true"></i>
        Clear Filters
      </button>
    </div>

    <!-- List -->
    <div class="card view-fade">
      <LoadingState v-if="notificationStore.loading" text="Loading notifications…" :rows="4" />
      <div v-else class="card-pad">
        <div v-if="notificationStore.notifications.length === 0" class="notification-list">
          <EmptyState icon="bi bi-bell-slash" title="No notifications" message="You're all caught up.">
            <button v-if="hasActiveFilters" class="btn btn-outline btn-sm" type="button" @click="resetFilters">Clear Filters</button>
          </EmptyState>
        </div>

        <ul v-else class="notification-list">
          <li
            v-for="n in notificationStore.notifications"
            :key="n.id"
            class="notification-item"
            :class="{ unread: !n.read_at }"
            role="button"
            tabindex="0"
            @click="read(n)"
            @keydown.enter="read(n)"
          >
            <div class="notif-icon" :class="typeClass(n.type)">
              <i :class="typeIcon(n.type)" aria-hidden="true"></i>
            </div>
            <div class="notif-body">
              <div class="notif-title">{{ n.title || 'Notification' }}</div>
              <div class="notif-msg">{{ n.message || '' }}</div>
              <div class="notif-time">{{ formatDateTime(n.created_at) }}</div>
            </div>
            <div v-if="!n.read_at" class="notif-dot" aria-hidden="true"></div>
            <button class="notif-delete" type="button" :aria-label="`Delete notification ${n.id}`" title="Delete" @click.stop="remove(n)">
              <i class="bi bi-trash" aria-hidden="true"></i>
            </button>
          </li>
        </ul>

        <!-- Pagination -->
        <div v-if="notificationStore.pagination.last_page > 1" class="flex items-center table-footer">
          <span class="pagination-info">Showing {{ start }}–{{ end }} of {{ notificationStore.pagination.total }} notifications</span>
          <AppPagination :current-page="notificationStore.pagination.current_page" :total-pages="notificationStore.pagination.last_page" @change="goPage" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useToast } from 'vue-toastification'
import { useNotificationStore } from '../../stores/notificationStore'
import { formatDateTime } from '../../utils/formatters'
import PageHeader from '../../components/common/PageHeader.vue'
import DraggableStatGrid from '../../components/common/DraggableStatGrid.vue'
import SearchInput from '../../components/common/SearchInput.vue'
import EmptyState from '../../components/common/EmptyState.vue'
import LoadingState from '../../components/common/LoadingState.vue'
import AppPagination from '../../components/common/AppPagination.vue'

const toast = useToast()
const notificationStore = useNotificationStore()

const typeOptions = ['success', 'info', 'warning', 'danger']

const statusLabel = (s) => {
  const str = String(s || '').trim()
  if (!str) return str
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

const typeIcon = (t) => {
  const v = String(t || '').toLowerCase()
  if (v === 'success') return 'bi bi-check-circle'
  if (v === 'danger') return 'bi bi-x-circle'
  if (v === 'warning') return 'bi bi-exclamation-triangle'
  return 'bi bi-info-circle'
}

const typeClass = (t) => {
  const v = String(t || '').toLowerCase()
  if (v === 'success') return 'success'
  if (v === 'danger') return 'danger'
  if (v === 'warning') return 'warning'
  return 'info'
}

const search = ref('')
const filterType = ref('')
const currentPage = ref(1)
const PER_PAGE = 20

async function read(n) {
  if (!n.read_at) {
    try {
      await notificationStore.markAsRead(n.id)
    } catch (error) {
      toast.error(error.message)
    }
  }
}

async function remove(n) {
  try {
    await notificationStore.removeNotification(n.id)
    toast.success('Notification deleted')
  } catch (error) {
    toast.error(error.message)
  }
}

async function markAll() {
  try {
    await notificationStore.markAllAsRead()
    toast.success('All notifications marked as read')
  } catch (error) {
    toast.error(error.message)
  }
}

const resetFilters = () => {
  search.value = ''
  filterType.value = ''
  currentPage.value = 1
}

const hasActiveFilters = computed(() => Boolean(search.value || filterType.value))

function onFilterChange() {
  currentPage.value = 1
  load()
}

const load = async () => {
  try {
    await notificationStore.fetchNotifications({
      search: search.value,
      type: filterType.value,
      page: currentPage.value,
      per_page: PER_PAGE,
    })
  } catch (error) {
    toast.error(error.message)
  }
}

function goPage(page) {
  currentPage.value = page
  load()
}

let searchTimer = null
watch(search, () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    currentPage.value = 1
    load()
  }, 300)
})

onMounted(load)

const start = computed(() => (notificationStore.pagination.total === 0 ? 0 : (notificationStore.pagination.current_page - 1) * notificationStore.pagination.per_page + 1))
const end = computed(() => Math.min(notificationStore.pagination.current_page * notificationStore.pagination.per_page, notificationStore.pagination.total))

const metricCards = computed(() => [
  { id: 'total-notifications', label: 'Total Notifications', value: notificationStore.pagination.total, icon: 'bi bi-bell', color: 'var(--primary)' },
  { id: 'unread', label: 'Unread', value: notificationStore.unreadCount, icon: 'bi bi-bell-fill', color: 'var(--warning)' },
])
</script>

<style scoped>
.notification-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.notification-item {
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0.8rem 0.9rem;
  cursor: pointer;
  transition: background var(--transition), border-color var(--transition);
  background: var(--surface);
}

.notification-item:hover {
  background: var(--surface-2);
  border-color: var(--gray-300);
}

.notification-item.unread {
  border-left: 4px solid var(--primary);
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
  font-size: 1.05rem;
  color: #fff;
}

.notif-icon.success {
  background: var(--success);
}

.notif-icon.danger {
  background: var(--danger);
}

.notif-icon.warning {
  background: var(--warning);
}

.notif-icon.info {
  background: var(--info);
}

.notif-body {
  flex: 1;
  min-width: 0;
}

.notif-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-strong);
}

.notif-msg {
  font-size: 13px;
  color: var(--text-secondary);
  margin-top: 2px;
  word-break: break-word;
}

.notif-time {
  font-size: 11.5px;
  color: var(--text-muted);
  margin-top: 4px;
}

.notif-dot {
  width: 8px;
  height: 8px;
  min-width: 8px;
  border-radius: 50%;
  background: var(--primary);
  margin-top: 8px;
}

.notif-delete {
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 0.95rem;
  padding: 6px;
  border-radius: 8px;
  cursor: pointer;
  transition: background var(--transition), color var(--transition);
}

.notif-delete:hover {
  background: var(--danger-soft);
  color: var(--danger);
}

.table-footer {
  border-top: 1px solid var(--border);
  padding-top: 0.85rem;
  margin-top: 0.85rem;
}
</style>
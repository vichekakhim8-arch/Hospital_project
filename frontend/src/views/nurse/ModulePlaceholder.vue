<template>
  <div class="page">
    <PageHeader :title="title" :subtitle="subtitle">
      <template #actions>
        <button v-if="action" class="btn btn-primary" type="button" @click="toast.info(`${title} module will be available here soon`);">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          {{ action }}
        </button>
      </template>
    </PageHeader>

    <div class="card card-pad">
      <EmptyState :icon="icon" :title="`${title} module is being prepared`" :message="message" />
    </div>
  </div>
</template>

<script setup>
import { useToast } from 'vue-toastification'
import PageHeader from '../../components/common/PageHeader.vue'
import EmptyState from '../../components/common/EmptyState.vue'

defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  action: { type: String, default: '' },
  icon: { type: String, default: 'bi bi-tools' },
  message: { type: String, default: 'This section will be populated once the module is connected to the system.' },
})

const toast = useToast()
</script>
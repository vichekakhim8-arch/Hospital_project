<template>
  <div class="page">
    <PageHeader :title="title" :subtitle="subtitle">
      <template #actions>
        <button v-if="action" class="btn btn-primary" type="button" @click="toast.info(t('doctor.placeholder.toast.availableSoon', { title }));">
          <i class="bi bi-plus-lg" aria-hidden="true"></i>
          {{ action }}
        </button>
      </template>
    </PageHeader>

    <div class="card card-pad">
      <EmptyState :icon="icon" :title="t('doctor.placeholder.empty.beingPrepared', { title })" :message="resolvedMessage" />
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useToast } from 'vue-toastification'
import { useI18n } from 'vue-i18n'
import PageHeader from '../../components/common/PageHeader.vue'
import EmptyState from '../../components/common/EmptyState.vue'

const { t } = useI18n()

const props = defineProps({
  title: { type: String, required: true },
  subtitle: { type: String, default: '' },
  action: { type: String, default: '' },
  icon: { type: String, default: 'bi bi-tools' },
  message: { type: String, default: '' },
})

const fallbackMessage = t('doctor.placeholder.empty.defaultMessage')
const resolvedMessage = computed(() => props.message || fallbackMessage)
const toast = useToast()
</script>
<template>
  <ModulePlaceholder
    :title="t('doctor.diagnosis.title')"
    :subtitle="t('doctor.diagnosis.subtitle')"
    :action="t('doctor.diagnosis.action')"
    icon="bi bi-clipboard2-pulse"
    :message="t('doctor.diagnosis.message')"
  />
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import ModulePlaceholder from './ModulePlaceholder.vue'

const { t } = useI18n()
</script>
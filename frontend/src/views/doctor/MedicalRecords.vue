<template>
  <ModulePlaceholder
    :title="t('doctor.medicalRecords.title')"
    :subtitle="t('doctor.medicalRecords.subtitle')"
    icon="bi bi-file-medical"
    :message="t('doctor.medicalRecords.message')"
  />
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import ModulePlaceholder from './ModulePlaceholder.vue'

const { t } = useI18n()
</script>
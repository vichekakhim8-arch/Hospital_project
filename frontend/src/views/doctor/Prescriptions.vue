<template>
  <ModulePlaceholder
    :title="t('doctor.prescriptions.title')"
    :subtitle="t('doctor.prescriptions.subtitle')"
    :action="t('doctor.prescriptions.action')"
    icon="bi bi-prescription2"
    :message="t('doctor.prescriptions.message')"
  />
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import ModulePlaceholder from './ModulePlaceholder.vue'

const { t } = useI18n()
</script>
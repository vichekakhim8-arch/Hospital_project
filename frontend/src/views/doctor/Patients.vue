<template>
  <ModulePlaceholder
    :title="t('doctor.patients.title')"
    :subtitle="t('doctor.patients.subtitle')"
    :action="t('doctor.patients.action')"
    icon="bi bi-people-fill"
    :message="t('doctor.patients.message')"
  />
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import ModulePlaceholder from './ModulePlaceholder.vue'

const { t } = useI18n()
</script>
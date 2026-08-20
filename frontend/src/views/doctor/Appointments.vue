<template>
  <ModulePlaceholder
    :title="t('doctor.appointments.title')"
    :subtitle="t('doctor.appointments.subtitle')"
    :action="t('doctor.appointments.action')"
    icon="bi bi-calendar-event"
    :message="t('doctor.appointments.message')"
  />
</template>

<script setup>
import { useI18n } from 'vue-i18n'
import ModulePlaceholder from './ModulePlaceholder.vue'

const { t } = useI18n()
</script>
<template>
  <div class="page">
    <PageHeader title="Profile" subtitle="Your personal information and preferences." />

    <div class="card card-pad">
      <EmptyState
        icon="bi bi-person"
        title="Profile is being prepared"
        message="Your personal details, contact information and preferences will appear here."
      />
    </div>
  </div>
</template>

<script setup>
import PageHeader from '../../components/common/PageHeader.vue'
import EmptyState from '../../components/common/EmptyState.vue'
</script>
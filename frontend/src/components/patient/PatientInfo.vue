<script setup>
defineProps({
  patient: {
    type: Object,
    default: () => ({})
  }
})
</script>

<template>
  <div class="patient-info card card-pad">
    <div class="top-block">
      <div class="avatar">{{ (patient.name || 'JR').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase() }}</div>
      <div>
        <p class="eyebrow">Patient profile</p>
        <h3>{{ patient.name || 'John Robertson' }}</h3>
      </div>
    </div>

    <div class="info-grid">
      <div>
        <span class="label">Medical ID</span>
        <strong>{{ patient.medicalId || 'MED-1024' }}</strong>
      </div>
      <div>
        <span class="label">Age</span>
        <strong>{{ patient.age || 34 }}</strong>
      </div>
      <div>
        <span class="label">Blood Group</span>
        <strong>{{ patient.bloodGroup || 'O+' }}</strong>
      </div>
      <div>
        <span class="label">Condition</span>
        <strong>{{ patient.condition || 'Stable' }}</strong>
      </div>
    </div>
  </div>
</template>

<style scoped>
.patient-info {
  width: 100%;
}

.top-block {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.1rem;
}

.avatar {
  width: 52px;
  height: 52px;
  border-radius: 16px;
  display: grid;
  place-items: center;
  color: #fff;
  background: linear-gradient(135deg, #14b8a6, #0f766e);
  font-weight: 800;
}

.eyebrow {
  margin: 0 0 0.2rem;
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.label {
  display: block;
  font-size: 0.7rem;
  color: var(--text-muted);
  letter-spacing: 0.06em;
  text-transform: uppercase;
  margin-bottom: 0.3rem;
}

strong {
  color: var(--text-strong);
}
</style>

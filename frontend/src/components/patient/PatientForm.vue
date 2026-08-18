<script setup>
defineProps({
  mode: {
    type: String,
    default: 'create'
  }
})
</script>

<template>
  <form class="patient-form card card-pad">
    <div class="form-grid">
      <label class="field">
        <span>Full Name</span>
        <input type="text" placeholder="Patient name" />
      </label>

      <label class="field">
        <span>Date of Birth</span>
        <input type="date" />
      </label>

      <label class="field">
        <span>Phone</span>
        <input type="tel" placeholder="+254 712 345 678" />
      </label>

      <label class="field">
        <span>Gender</span>
        <select>
          <option>Male</option>
          <option>Female</option>
          <option>Other</option>
        </select>
      </label>

      <label class="field full">
        <span>Address</span>
        <textarea rows="3" placeholder="Patient residential address"></textarea>
      </label>
    </div>

    <div class="actions">
      <button type="button" class="btn btn-outline">Cancel</button>
      <button type="submit" class="btn btn-primary">{{ mode === 'edit' ? 'Update Patient' : 'Add Patient' }}</button>
    </div>
  </form>
</template>

<style scoped>
.patient-form {
  width: 100%;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.field.full {
  grid-column: 1 / -1;
}

.field span {
  font-size: 0.72rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  font-weight: 700;
  color: var(--text-muted);
}

input,
select,
textarea {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: var(--surface-2);
  color: var(--text-strong);
  padding: 0.8rem 0.9rem;
  font: inherit;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: rgba(42, 125, 225, 0.5);
  box-shadow: 0 0 0 4px rgba(42, 125, 225, 0.12);
}

textarea {
  resize: vertical;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.2rem;
}
</style>

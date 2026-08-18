<script setup>
defineProps({
  mode: {
    type: String,
    default: 'create'
  }
})
</script>

<template>
  <form class="doctor-form card card-pad">
    <div class="form-grid">
      <label class="field">
        <span>Full Name</span>
        <input type="text" placeholder="Enter doctor name" />
      </label>

      <label class="field">
        <span>Specialty</span>
        <input type="text" placeholder="e.g. Cardiology" />
      </label>

      <label class="field">
        <span>Department</span>
        <input type="text" placeholder="Department name" />
      </label>

      <label class="field">
        <span>Shift</span>
        <input type="text" placeholder="Mon-Fri • 08:00 - 16:00" />
      </label>

      <label class="field full">
        <span>Notes</span>
        <textarea rows="4" placeholder="Add doctor notes or responsibilities"></textarea>
      </label>
    </div>

    <div class="actions">
      <button type="button" class="btn btn-outline">Cancel</button>
      <button type="submit" class="btn btn-primary">{{ mode === 'edit' ? 'Save Changes' : 'Add Doctor' }}</button>
    </div>
  </form>
</template>

<style scoped>
.doctor-form {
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
  text-transform: uppercase;
  letter-spacing: 0.06em;
  font-weight: 700;
  color: var(--text-muted);
}

input,
textarea {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 0.8rem 0.9rem;
  background: var(--surface-2);
  color: var(--text-strong);
  font: inherit;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

input:focus,
textarea:focus {
  outline: none;
  border-color: rgba(42, 125, 225, 0.5);
  box-shadow: 0 0 0 4px rgba(42, 125, 225, 0.12);
}

textarea {
  resize: vertical;
}

.actions {
  margin-top: 1.2rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>

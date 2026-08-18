<script setup>
defineProps({
  mode: {
    type: String,
    default: 'create'
  }
})
</script>

<template>
  <form class="appointment-form card card-pad">
    <div class="form-grid">
      <label class="field">
        <span>Patient Name</span>
        <input type="text" placeholder="Enter patient name" />
      </label>

      <label class="field">
        <span>Doctor</span>
        <select>
          <option>Dr. Sarah Johnson</option>
          <option>Dr. Monica Lee</option>
          <option>Dr. Daniel Paul</option>
        </select>
      </label>

      <label class="field">
        <span>Appointment Date</span>
        <input type="date" />
      </label>

      <label class="field">
        <span>Time</span>
        <input type="time" />
      </label>

      <label class="field full">
        <span>Reason / Notes</span>
        <textarea rows="4" placeholder="Describe the appointment purpose"></textarea>
      </label>
    </div>

    <div class="actions">
      <button type="button" class="btn btn-outline">Cancel</button>
      <button type="submit" class="btn btn-primary">{{ mode === 'edit' ? 'Update Appointment' : 'Book Appointment' }}</button>
    </div>
  </form>
</template>

<style scoped>
.appointment-form {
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
  color: var(--text-strong);
  font-weight: 600;
}

.field.full {
  grid-column: 1 / -1;
}

.field span {
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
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
  margin-top: 1.2rem;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}
</style>

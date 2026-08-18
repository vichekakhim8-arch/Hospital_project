<template>
  <div class="page nurse-vitals">
    <header class="page-header">
      <div class="page-heading">
        <p class="eyebrow">Observation room</p>
        <h1 class="page-title">Vital signs</h1>
      </div>
      <div class="page-actions">
        <button class="btn btn-outline">
          <i class="bi bi-calendar2-week"></i>
          This week
        </button>
        <button class="btn btn-primary">
          <i class="bi bi-plus-lg"></i>
          Add record
        </button>
      </div>
    </header>

    <section class="metrics-grid">
      <div v-for="metric in metrics" :key="metric.label" class="metric-card card card-hover">
        <div class="metric-head">
          <span>{{ metric.label }}</span>
          <i :class="metric.icon"></i>
        </div>
        <strong>{{ metric.value }}</strong>
        <small :class="metric.statusClass">{{ metric.note }}</small>
      </div>
    </section>

    <section class="content-grid">
      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Quick observation</h3>
            <span class="sub">Latest patient checks</span>
          </div>
        </div>

        <form class="vital-form">
          <div class="field-grid">
            <label class="field">
              <span>Patient</span>
              <select>
                <option>Sarah James</option>
                <option>Daniel Brooks</option>
                <option>Emma Carter</option>
              </select>
            </label>

            <label class="field">
              <span>Temperature</span>
              <input type="text" value="36.7°C" />
            </label>

            <label class="field">
              <span>Blood pressure</span>
              <input type="text" value="118/76" />
            </label>

            <label class="field">
              <span>Heart rate</span>
              <input type="text" value="72 bpm" />
            </label>

            <label class="field">
              <span>Respiration</span>
              <input type="text" value="18 rpm" />
            </label>

            <label class="field">
              <span>Oxygen</span>
              <input type="text" value="98%" />
            </label>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-outline">Cancel</button>
            <button type="submit" class="btn btn-primary">Save record</button>
          </div>
        </form>
      </div>

      <div class="panel card">
        <div class="card-head">
          <div>
            <h3>Recent entries</h3>
            <span class="sub">Last 24 hours</span>
          </div>
        </div>

        <div class="entries-list">
          <div v-for="entry in entries" :key="entry.id" class="entry-item">
            <div class="entry-meta">
              <strong>{{ entry.name }}</strong>
              <small>{{ entry.time }}</small>
            </div>
            <div class="entry-values">
              <span>{{ entry.temp }}</span>
              <span>{{ entry.bp }}</span>
              <span>{{ entry.hr }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
const metrics = [
  { label: 'Temperature', value: '36.8°C', note: 'Normal range', statusClass: 'good', icon: 'bi bi-thermometer-half' },
  { label: 'Blood pressure', value: '122/80', note: 'Stable', statusClass: 'good', icon: 'bi bi-heart-pulse-fill' },
  { label: 'Respiration', value: '18 rpm', note: 'Within expected', statusClass: 'good', icon: 'bi bi-wind' },
  { label: 'Saturation', value: '98%', note: 'Improving', statusClass: 'warning', icon: 'bi bi-droplet-half' },
]

const entries = [
  { id: 1, name: 'Sarah James', time: '08:35 AM', temp: '36.7°C', bp: '118/76', hr: '72 bpm' },
  { id: 2, name: 'Daniel Brooks', time: '09:10 AM', temp: '37.1°C', bp: '132/88', hr: '84 bpm' },
  { id: 3, name: 'Emma Carter', time: '09:55 AM', temp: '36.9°C', bp: '96/58', hr: '110 bpm' },
  { id: 4, name: 'Marcus Lee', time: '10:40 AM', temp: '36.6°C', bp: '120/80', hr: '70 bpm' },
]
</script>

<style scoped>
.nurse-vitals {
  max-width: 1420px;
  margin: 0 auto;
}

.eyebrow {
  margin: 0 0 0.35rem;
  font-size: 0.7rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--text-muted);
  font-weight: 700;
}

.page-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  margin-bottom: 1.5rem;
}

.page-title {
  margin: 0;
  font-size: clamp(1.75rem, 2vw, 2.3rem);
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 1rem;
  margin-bottom: 1.2rem;
}

.metric-card {
  padding: 1rem 1.1rem;
}

.metric-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 0.8rem;
  color: var(--text-muted);
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.metric-card strong {
  display: block;
  font-size: 1.5rem;
  color: var(--text-strong);
}

.metric-card small {
  display: inline-block;
  margin-top: 0.4rem;
  font-size: 0.72rem;
  font-weight: 700;
}

.metric-card small.good {
  color: var(--success);
}

.metric-card small.warning {
  color: var(--warning);
}

.content-grid {
  display: grid;
  grid-template-columns: 1.2fr 0.8fr;
  gap: 1.2rem;
}

.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 1rem 1.2rem 0.8rem;
  border-bottom: 1px solid var(--border);
}

.card-head h3 {
  margin: 0;
  font-size: 1.02rem;
}

.sub {
  color: var(--text-muted);
  font-size: 0.72rem;
}

.vital-form {
  padding: 1.2rem;
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.field span {
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--text-muted);
}

.field input,
.field select {
  width: 100%;
  border: 1px solid var(--border);
  background: var(--surface-2);
  color: var(--text-strong);
  border-radius: 12px;
  padding: 0.8rem 0.9rem;
  font: inherit;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.field input:focus,
.field select:focus {
  outline: none;
  border-color: rgba(42, 125, 225, 0.55);
  box-shadow: 0 0 0 4px rgba(42, 125, 225, 0.12);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.entries-list {
  display: grid;
  gap: 0.8rem;
  padding: 1rem 1.2rem 1.2rem;
}

.entry-item {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  align-items: center;
  padding: 0.8rem 0.9rem;
  border: 1px solid var(--border);
  border-radius: 12px;
  background: rgba(148, 163, 184, 0.02);
}

.entry-meta {
  display: flex;
  flex-direction: column;
  gap: 0.18rem;
}

.entry-meta strong {
  color: var(--text-strong);
}

.entry-meta small {
  color: var(--text-muted);
  font-size: 0.72rem;
}

.entry-values {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.entry-values span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.28rem 0.55rem;
  border-radius: 999px;
  background: var(--surface-2);
  color: var(--text-strong);
  font-size: 0.7rem;
  font-weight: 700;
}

@media (max-width: 900px) {
  .content-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .field-grid {
    grid-template-columns: 1fr;
  }

  .page-header {
    align-items: flex-start;
  }

  .page-actions {
    width: 100%;
  }

  .page-actions .btn {
    flex: 1;
  }

  .entry-item {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>

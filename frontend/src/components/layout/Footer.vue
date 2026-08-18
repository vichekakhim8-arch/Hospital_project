<script setup>
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="site-footer">
    <div class="footer-inner">
      <div>
        <strong>SmartCare Hospital</strong>
        <span>Patient-first healthcare management platform</span>
      </div>
      <p>© {{ currentYear }} All rights reserved.</p>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  width: 100%;
  border-top: 1px solid var(--border);
  background: rgba(255, 255, 255, 0.72);
}

.footer-inner {
  max-width: 1440px;
  margin: 0 auto;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
  color: var(--text-muted);
}

.footer-inner strong {
  color: var(--text-strong);
}

.footer-inner span {
  margin-left: 0.5rem;
}

.footer-inner p {
  margin: 0;
  font-size: 0.8rem;
}
</style>

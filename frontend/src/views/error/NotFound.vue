<template>
  <div class="error-page">
    <div class="error-code">404</div>
    <h1>Page not found</h1>
    <p>The page you are looking for does not exist or has been moved.</p>
    <router-link to="/" class="btn btn-primary">
      <i class="bi bi-house-door" aria-hidden="true"></i>
      Back to home
    </router-link>
  </div>
</template>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.6rem;
  text-align: center;
  padding: 2rem;
  background: var(--bg);
}
.error-code {
  font-size: 5rem;
  font-weight: 800;
  letter-spacing: -0.04em;
  color: var(--primary);
  line-height: 1;
}
.error-page h1 {
  font-size: 24px;
}
.error-page p {
  color: var(--text-secondary);
  margin-bottom: 1rem;
}
</style>
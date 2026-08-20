<template>
  <div class="HealthArticles page-container">
    <div class="page-header">
      <div>
        <h1 class="page-title">Health Articles</h1>
        <p class="page-subtitle">Insights, tips and updates from our medical team.</p>
      </div>
    </div>

    <AppLoader v-if="loading" text="Loading articles..." />

    <div v-else-if="articles.length" class="grid grid-3">
      <RouterLink
        v-for="article in articles"
        :key="article.id"
        :to="`/health-articles/${article.slug || article.id}`"
        class="card card-hover article-card"
      >
        <div class="article-cover" v-if="article.image">
          <img :src="article.image" :alt="article.title" />
        </div>
        <div class="article-cover article-cover-fallback" v-else>
          <i class="bi bi-newspaper" aria-hidden="true"></i>
        </div>
        <div class="article-body">
          <div class="article-top">
            <span class="badge badge-primary" v-if="article.category">{{ article.category }}</span>
            <span class="article-date">{{ formatDate(article.published_at) }}</span>
          </div>
          <h3 class="article-title">{{ article.title }}</h3>
          <p class="article-excerpt">{{ article.excerpt }}</p>
          <div class="article-meta">
            <i class="bi bi-person" aria-hidden="true"></i>
            <span>{{ article.author || 'Hospital Team' }}</span>
          </div>
        </div>
      </RouterLink>
    </div>

    <div v-else class="card empty-state">
      <i class="bi bi-newspaper" aria-hidden="true"></i>
      <h4>No articles yet</h4>
      <p>Health articles will be published here soon.</p>
    </div>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { storeToRefs } from 'pinia'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'
import { formatDate } from '../../utils/formatters'

const publicStore = usePublicStore()
const toast = useToast()

const { articles, loading } = storeToRefs(publicStore)

onMounted(() => {
  publicStore.fetchHome().catch((e) => toast.error(e.message))
})
</script>

<style scoped>
.page-container {
  max-width: 1280px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.page-header {
  margin-bottom: 1.5rem;
}

.article-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  text-decoration: none;
}

.article-cover {
  height: 180px;
  overflow: hidden;
  flex-shrink: 0;
}

.article-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.article-cover-fallback {
  background: var(--primary-soft);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 2.6rem;
  color: var(--primary);
}

.article-body {
  padding: 1.25rem 1.4rem 1.4rem;
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  flex: 1;
}

.article-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
}

.article-date {
  font-size: 0.75rem;
  color: var(--text-muted);
  font-weight: 600;
}

.article-title {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--text-strong);
  line-height: 1.4;
}

.article-excerpt {
  color: var(--text-secondary);
  font-size: 0.85rem;
  line-height: 1.55;
  margin: 0;
  flex: 1;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: var(--text-muted);
}
</style>
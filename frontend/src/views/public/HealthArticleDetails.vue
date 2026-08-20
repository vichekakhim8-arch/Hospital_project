<template>
  <div class="HealthArticleDetails page-container">
    <AppLoader v-if="loading" text="Loading article..." />

    <template v-else>
      <article v-if="article" class="card article-card">
        <div class="article-cover" v-if="article.image">
          <img :src="article.image" :alt="article.title" />
        </div>

        <div class="article-content">
          <div class="article-top">
            <span class="badge badge-primary" v-if="article.category">{{ article.category }}</span>
            <span class="article-date">{{ formatDate(article.published_at) }}</span>
          </div>

          <h1 class="article-title">{{ article.title }}</h1>

          <div class="article-meta">
            <div class="avatar sm" v-if="article.author">{{ getInitials(article.author) }}</div>
            <div v-else class="avatar sm">H</div>
            <div>
              <span class="author-name">{{ article.author || 'Hospital Team' }}</span>
              <span class="author-role">Hospital Publication</span>
            </div>
          </div>

          <div class="article-excerpt">{{ article.excerpt }}</div>
          <div class="article-body">{{ article.content }}</div>
        </div>

        <div class="article-footer">
          <RouterLink to="/health-articles" class="btn btn-outline">
            <i class="bi bi-arrow-left" aria-hidden="true"></i> All Articles
          </RouterLink>
        </div>
      </article>

      <div v-else class="card empty-state">
        <i class="bi bi-newspaper" aria-hidden="true"></i>
        <h4>Article not found</h4>
        <p>The article you are looking for does not exist.</p>
        <RouterLink to="/health-articles" class="btn btn-outline mt-3">Back to Articles</RouterLink>
      </div>
    </template>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { usePublicStore } from '../../stores/publicStore'
import { useToast } from 'vue-toastification'
import AppLoader from '../../components/common/AppLoader.vue'
import { formatDate, getInitials } from '../../utils/formatters'

const route = useRoute()
const publicStore = usePublicStore()
const toast = useToast()

const loading = ref(false)

const article = computed(() => {
  const param = String(route.params.id || '')
  return publicStore.articles.find(
    (a) => String(a.slug) === param || String(a.id) === param
  ) || null
})

onMounted(async () => {
  if (publicStore.articles.length) return
  loading.value = true
  try {
    await publicStore.fetchHome()
  } catch (e) {
    toast.error(e.message)
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.page-container {
  max-width: 860px;
  margin: 0 auto;
  padding: 3rem 1.5rem;
}

.article-card {
  overflow: hidden;
}

.article-cover {
  height: 320px;
  overflow: hidden;
}

.article-cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.article-content {
  padding: 2rem 2.5rem;
}

.article-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-bottom: 1rem;
  flex-wrap: wrap;
}

.article-date {
  font-size: 0.8rem;
  color: var(--text-muted);
  font-weight: 600;
}

.article-title {
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.3;
  margin-bottom: 1rem;
}

.article-meta {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 0;
  border-top: 1px solid var(--border);
  border-bottom: 1px solid var(--border);
  margin-bottom: 1.5rem;
}

.author-name {
  display: block;
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--text-strong);
}

.author-role {
  font-size: 0.78rem;
  color: var(--text-muted);
}

.article-excerpt {
  font-size: 1.05rem;
  font-weight: 500;
  color: var(--text-secondary);
  line-height: 1.7;
  margin-bottom: 1.25rem;
}

.article-body {
  color: var(--text);
  line-height: 1.85;
  font-size: 1rem;
  white-space: pre-line;
}

.article-footer {
  padding: 1.25rem 2.5rem;
  border-top: 1px solid var(--border);
  background: var(--surface-2);
}

@media (max-width: 640px) {
  .article-cover {
    height: 200px;
  }
  .article-content {
    padding: 1.5rem 1.25rem;
  }
  .article-title {
    font-size: 1.5rem;
  }
  .article-footer {
    padding: 1rem 1.25rem;
  }
}
</style>
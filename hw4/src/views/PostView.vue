<template>
  <main class="post-page">
    <router-link to="/">Back to posts</router-link>
    <p v-if="loading" class="status">Loading post...</p>
    <p v-else-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
    <article v-else-if="post" class="post">
      <p class="date">{{ formattedDate }}</p>
      <p>{{ post.body }}</p>
    </article>
  </main>
</template>

<script>
export default {
  name: 'PostView',
  data() {
    return {
      post: null,
      loading: true,
      errorMessage: ''
    }
  },
  computed: {
    formattedDate() {
      return this.post ? new Date(this.post.date).toLocaleString() : ''
    }
  },
  watch: {
    '$route.params.id'() {
      this.loadPost()
    }
  },
  created() {
    this.loadPost()
  },
  methods: {
    async loadPost() {
      this.loading = true
      this.errorMessage = ''
      try {
        const response = await fetch(`/posts/${encodeURIComponent(this.$route.params.id)}`, {
          credentials: 'include'
        })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Could not load post')
        this.post = result
      } catch (error) {
        this.errorMessage = error.message
      } finally {
        this.loading = false
      }
    }
  }
}
</script>

<style scoped>
.post-page {
  flex: 1;
  width: min(100% - 2rem, 700px);
  margin: 0 auto;
  padding: 3rem 0;
}

.post {
  margin-top: 1.5rem;
  padding: 1.5rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #f9f9f9;
  line-height: 1.6;
}

.date,
.status {
  margin-bottom: 1rem;
  color: #666;
}

.error {
  margin-top: 1rem;
  color: #b42318;
}
</style>

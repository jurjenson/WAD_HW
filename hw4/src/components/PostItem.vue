<template>
  <router-link class="post-link" :to="{ name: 'post', params: { id: post.id } }">
    <article class="post">
      <p class="date">{{ formattedDate }}</p>
      <p>{{ post.body }}</p>
    </article>
  </router-link>
</template>

<script>
export default {
  name: 'PostItem',
  props: {
    post: { type: Object, required: true }
  },
  computed: {
    formattedDate() {
      return new Date(this.post.date).toLocaleDateString('en-US', {
        month: 'short', day: 'numeric', year: 'numeric'
      })
    }
  }
}
</script>

<style scoped>
.post-link {
  color: inherit;
  text-decoration: none;
}

.post {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 1rem;
  background-color: #f9f9f9;
  transition: box-shadow 0.2s;
}

.post-link:hover .post {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.date {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 0.75rem;
}

p {
  line-height: 1.5;
}
</style>
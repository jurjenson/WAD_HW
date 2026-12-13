<template>
  <main class="add-post">
    <h1>Add post</h1>
    <p>The post creation form will be added when its requirements are available.</p>
    <router-link to="/">Back to posts</router-link>
  </main>
</template>

<script>
export default {
  name: 'AddPostView'
}
</script>

<style scoped>
.add-post {
  flex: 1;
  width: min(100% - 2rem, 700px);
  margin: 0 auto;
  padding: 3rem 0;
  line-height: 1.6;
}

h1 {
  margin-bottom: 1rem;
}

p {
  margin-bottom: 1rem;
}
</style>

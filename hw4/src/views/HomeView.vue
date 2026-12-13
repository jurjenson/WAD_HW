<template>
  <div class="home">
    <div class="side"></div>

    <main class="posts">
      <button class="logout" @click="logout">Logout</button>

      <p v-if="posts.length === 0" class="status">There are no posts yet.</p>
      <PostItem v-for="post in posts" :key="post.id" :post="post" />

      <div class="actions">
        <router-link class="button" to="/addpost">Add post</router-link>
        <button @click="deleteAll">Delete all</button>
      </div>
    </main>

    <div class="side"></div>
  </div>
</template>

<script>
import PostItem from '../components/PostItem.vue'

export default {
  name: 'HomeView',
  components: { PostItem },
  computed: {
    posts() {
      return this.$store.getters.allPosts
    }
  },
  methods: {
    async deleteAll() {
      await fetch('/posts', { method: 'DELETE', credentials: 'include' })
      this.$store.commit('setPosts', [])
    },
    async logout() {
      await fetch('/auth/logout', { credentials: 'include' })
      this.$router.push('/login')
    }
  },
  mounted() {
    // võtab postitused serverist kui leht avatakse
    this.$store.dispatch('fetchPosts')
  }
}
</script>

<style scoped>
.home {
  flex: 1;
  display: flex;
  gap: 20px;
  padding: 20px;
}

.side {
  flex: 1;
  background-color: #ccc;
  border-radius: 8px;
}

.posts {
  width: min(100%, 500px);
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.logout {
  align-self: center;
}

.actions {
  display: flex;
  justify-content: space-between;
}

.button,
button {
  display: inline-block;
  padding: 5px 20px;
  border: none;
  border-radius: 15px;
  background-color: #8fb0e0;
  color: white;
  font: inherit;
  font-size: 14px;
  cursor: pointer;
  text-decoration: none;
}

.button:hover,
button:hover {
  background-color: #6f95d0;
}

.status {
  color: #555;
  text-align: center;
}

@media (max-width: 600px) {
  .side {
    display: none;
  }
}
</style>
<template>
  <div class="home">
    <main class="posts">
      <div class="home-header">
        <h1>Posts</h1>
        <div class="actions">
          <router-link class="button" :to="{ name: 'add-post' }">Add post</router-link>
          <button type="button" :disabled="loading || deleting" @click="deleteAll">
            {{ deleting ? 'Deleting...' : 'Delete all' }}
          </button>
          <button type="button" :disabled="loggingOut" @click="logout">
            {{ loggingOut ? 'Logging out...' : 'Logout' }}
          </button>
        </div>
      </div>

      <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
      <p v-else-if="loading" class="status">Loading posts...</p>
      <p v-else-if="posts.length === 0" class="status">There are no posts yet.</p>

      <PostItem v-for="post in posts" :key="post.id" :post="post" />
    </main>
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
  data() {
    return {
      loading: true,
      deleting: false,
      loggingOut: false,
      errorMessage: ''
    }
  },
  methods: {
    async loadPosts() {
      this.loading = true
      this.errorMessage = ''
      try {
        await this.$store.dispatch('fetchPosts')
      } catch (error) {
        this.errorMessage = error.message
      } finally {
        this.loading = false
      }
    },
    async deleteAll() {
      this.errorMessage = ''
      this.deleting = true
      try {
        const response = await fetch('/posts', {
          method: 'DELETE',
          credentials: 'include'
        })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Could not delete posts')
        this.$store.commit('setPosts', [])
      } catch (error) {
        this.errorMessage = error.message
      } finally {
        this.deleting = false
      }
    },
    async logout() {
      this.errorMessage = ''
      this.loggingOut = true
      try {
        const response = await fetch('/auth/logout', { credentials: 'include' })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Could not log out')
        await this.$router.replace({ name: 'login' })
      } catch (error) {
        this.errorMessage = error.message
      } finally {
        this.loggingOut = false
      }
    }
  },
  mounted() {
    this.loadPosts()
  }
}
</script>

<style scoped>
.home {
  flex: 1;
  padding: 20px;
}

.posts {
  width: min(100%, 700px);
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.home-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.actions {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.button,
.actions button {
  display: inline-block;
  padding: 0.6rem 1rem;
  border: none;
  border-radius: 5px;
  background-color: #333;
  color: white;
  font: inherit;
  cursor: pointer;
  text-decoration: none;
}

.actions button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.error {
  color: #b42318;
}

.status {
  color: #555;
}

@media (max-width: 600px) {
  .home {
    padding: 16px;
  }

  .home-header {
    align-items: flex-start;
  }
}
</style>
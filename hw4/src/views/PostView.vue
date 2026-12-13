<template>
  <main class="page">
    <form class="card" @submit.prevent="updatePost">
      <h1>A Post</h1>
      <p class="date">{{ formattedDate }}</p>

      <div class="row">
        <label for="body">Body</label>
        <input id="body" v-model="body" type="text" placeholder="body" required>
      </div>

      <div class="buttons">
        <button type="submit">Update</button>
        <button type="button" @click="deletePost">Delete</button>
      </div>
    </form>
  </main>
</template>

<script>
export default {
  name: 'PostView',
  data() {
    return {
      post: null,
      body: ''
    }
  },
  computed: {
    formattedDate() {
      return this.post ? new Date(this.post.date).toLocaleString() : ''
    }
  },
  methods: {
    async getPost() {
      const id = this.$route.params.id
      const response = await fetch('/posts/' + id, { credentials: 'include' })
      this.post = await response.json()
      this.body = this.post.body
    },
    async updatePost() {
      const id = this.$route.params.id
      await fetch('/posts/' + id, {
        method: 'PUT',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: this.body })
      })
      this.$router.push('/')
    },
    async deletePost() {
      const id = this.$route.params.id
      await fetch('/posts/' + id, { method: 'DELETE', credentials: 'include' })
      this.$router.push('/')
    }
  },
  mounted() {
    this.getPost()
  }
}
</script>

<style scoped>
.page {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  margin: 20px;
  padding: 30px 16px;
  background: #ccc;
  border-radius: 8px;
}

.card {
  width: 100%;
  max-width: 380px;
  background: #eef3e2;
  padding: 20px 25px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

h1 {
  font-size: 1.1rem;
  font-weight: normal;
  text-align: center;
}

.date {
  font-size: 13px;
  color: #666;
  text-align: right;
}

.row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.row label {
  width: 75px;
}

.row input {
  flex: 1;
  padding: 7px 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.buttons {
  display: flex;
  justify-content: space-around;
}

button {
  padding: 6px 28px;
  border: none;
  border-radius: 15px;
  background: #8fb0e0;
  color: white;
  cursor: pointer;
}

button:hover {
  background: #6f95d0;
}

</style>

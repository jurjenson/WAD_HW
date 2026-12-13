<template>
  <main class="page">
    <form class="card" @submit.prevent="addPost">
      <h1>Add Post</h1>

      <div class="row">
        <label for="body">Body</label>
        <input id="body" v-model="body" type="text" placeholder="body" required>
      </div>

      <button type="submit">Add</button>
    </form>
  </main>
</template>

<script>
export default {
  name: 'AddPostView',
  data() {
    return {
      body: ''
    }
  },
  methods: {
    async addPost() {
      // saadame ainult body, kuupäeva lisab andmebaas ise
      await fetch('/posts', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: this.body })
      })
      this.$router.push('/')
    }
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

button {
  align-self: center;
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

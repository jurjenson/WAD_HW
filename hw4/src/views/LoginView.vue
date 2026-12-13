<template>
  <main class="login-page">
    <form class="login-form" @submit.prevent="login">
      <div class="row">
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" placeholder="Email" required>
      </div>

      <div class="row">
        <label for="password">Password</label>
        <input id="password" v-model="password" type="password" placeholder="Password" required>
      </div>

      <p v-if="errorMessage" class="message">{{ errorMessage }}</p>

      <div class="buttons">
        <button type="submit">Login</button>
        <span>Or</span>
        <button type="button" @click="$router.push('/signup')">Signup</button>
      </div>
    </form>
  </main>
</template>

<script>
export default {
  name: 'LoginView',
  data() {
    return {
      email: '',
      password: '',
      errorMessage: ''
    }
  },
  methods: {
    async login() {
      const response = await fetch('/auth/login', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: this.email, password: this.password })
      })
      const data = await response.json()

      if (response.ok) {
        this.$router.push('/')
      } else {
        this.errorMessage = data.error
      }
    }
  }
}
</script>

<style scoped>
.login-page {
  flex: 1;
  display: flex;
  justify-content: center;
  padding: 30px 16px;
}

.login-form {
  width: 100%;
  max-width: 380px;
  align-self: flex-start;
  background: #eef3e2;
  padding: 20px 25px;
  border-radius: 10px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.row label {
  width: 75px;
  text-align: right;
}

.row input {
  flex: 1;
  padding: 7px 10px;
  border: 1px solid #ddd;
  border-radius: 8px;
}

.buttons {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 10px;
}

button {
  padding: 6px 22px;
  border: none;
  border-radius: 15px;
  background: #8fb0e0;
  color: white;
  cursor: pointer;
}

button:hover {
  background: #6f95d0;
}

.message {
  color: #c0392b;
  font-size: 14px;
}
</style>

<template>
  <main class="login-page">
    <form class="login-form" @submit.prevent="login">
      <h1>Log in</h1>

      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" autocomplete="email" required>

      <label for="password">Password</label>
      <input id="password" v-model="password" type="password" autocomplete="current-password" required>

      <p v-if="errorMessage" class="message" role="alert">{{ errorMessage }}</p>

      <button type="submit" :disabled="submitting">
        {{ submitting ? 'Logging in...' : 'Log in' }}
      </button>
      <button type="button" class="signup-button" @click="$router.push({ name: 'signup' })">
        Sign up
      </button>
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
      errorMessage: '',
      submitting: false
    }
  },
  created() {
    if (this.$route.query.reason === 'auth-unavailable') {
      this.errorMessage = 'Unable to verify your login. Please try again when the server is available.'
    }
  },
  methods: {
    async login() {
      this.errorMessage = ''
      this.submitting = true
      try {
        const response = await fetch('/auth/login', {
          method: 'POST',
          credentials: 'include',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: this.email, password: this.password })
        })
        const result = await response.json()
        if (!response.ok) throw new Error(result.error || 'Login failed')

        const requestedPath = this.$route.query.redirect
        const destination = typeof requestedPath === 'string' &&
          requestedPath.startsWith('/') &&
          !requestedPath.startsWith('//')
          ? requestedPath
          : '/'
        await this.$router.push(destination)
      } catch (error) {
        if (error instanceof SyntaxError) {
          this.errorMessage = 'The server returned an invalid response. Please try again.'
        } else {
          this.errorMessage = error.message === 'Failed to fetch'
            ? 'Unable to reach the server. Please try again.'
            : error.message
        }
      } finally {
        this.submitting = false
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
  align-items: center;
  padding: 2rem 1rem;
}

.login-form {
  width: min(100%, 560px);
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding: 1.5rem;
  border: 1px solid #ddd;
  border-radius: 8px;
  background: #f9f9f9;
}

.login-form h1 {
  font-size: 1.5rem;
}

.login-form label {
  font-weight: 600;
}

.login-form input {
  width: 100%;
  padding: 0.75rem;
  border: 1px solid #bbb;
  border-radius: 4px;
  font: inherit;
}

.login-form button {
  align-self: flex-start;
  padding: 0.7rem 1.25rem;
  border: 0;
  border-radius: 4px;
  background: #333;
  color: white;
  font: inherit;
  cursor: pointer;
}

.login-form button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.login-form .signup-button {
  background: #666;
}

.message {
  color: #b42318;
}
</style>

import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import LoginView from '../views/LoginView.vue'
import SignupView from '../views/SignupView.vue'
import ContactsView from '../views/ContactsView.vue'
import AddPostView from '../views/AddPostView.vue'
import PostView from '../views/PostView.vue'

const routes = [
  { path: '/', name: 'home', component: HomeView, meta: { requiresAuth: true } },
  { path: '/login', name: 'login', component: LoginView },
  { path: '/signup', name: 'signup', component: SignupView },
  { path: '/contacts', name: 'contacts', component: ContactsView },
  { path: '/posts/new', name: 'add-post', component: AddPostView, meta: { requiresAuth: true } },
  { path: '/posts/:id', name: 'post', component: PostView, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach(async to => {
  if (!to.meta.requiresAuth) return true

  try {
    const response = await fetch('/auth/authenticate', { credentials: 'include' })
    if (!response.ok) throw new Error(`Authentication check failed (${response.status})`)

    const { authenticated } = await response.json()
    if (authenticated) return true

    return { name: 'login', query: { redirect: to.fullPath } }
  } catch (error) {
    console.error('Could not verify authentication:', error)
    return {
      name: 'login',
      query: { redirect: to.fullPath, reason: 'auth-unavailable' }
    }
  }
})

export default router
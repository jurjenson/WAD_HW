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
  { path: '/addpost', name: 'add-post', component: AddPostView, meta: { requiresAuth: true } },
  { path: '/post/:id', name: 'post', component: PostView, meta: { requiresAuth: true } }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

// kui leht vajab sisselogimist, küsime serverilt kas jwt on olemas
router.beforeEach(async (to) => {
  if (!to.meta.requiresAuth) return true

  try {
    const response = await fetch('/auth/authenticate', { credentials: 'include' })
    const data = await response.json()
    if (data.authenticated) return true
  } catch (error) {
    console.log(error)
  }
  return { name: 'login' }
})

export default router

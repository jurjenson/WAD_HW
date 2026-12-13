import { createStore } from 'vuex'

export default createStore({
  state: {
    posts: []
  },
  getters: {
    allPosts: state => state.posts
  },
  mutations: {
    setPosts(state, posts) {
      state.posts = posts
    }
  },
  actions: {
    async fetchPosts({ commit }) {
      const response = await fetch('/posts', { credentials: 'include' })
      const posts = await response.json()
      if (!response.ok) throw new Error(posts.error || 'Could not load posts')
      if (!Array.isArray(posts)) throw new Error('The server returned an invalid posts list')
      commit('setPosts', posts)
    }
  }
})
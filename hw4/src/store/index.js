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
      commit('setPosts', posts)
    }
  }
})

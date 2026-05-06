export default {
  namespaced: true,
  state: {
    drawer: true,
    darkMode: false,
    loading: false,
    snackbar: {
      show: false,
      text: '',
      color: 'success'
    }
  },
  mutations: {
    TOGGLE_DRAWER(state) {
      state.drawer = !state.drawer
    },
    SET_DRAWER(state, value) {
      state.drawer = value
    },
    TOGGLE_DARK_MODE(state) {
      state.darkMode = !state.darkMode
    },
    SET_LOADING(state, status) {
      state.loading = status
    },
    SHOW_SNACKBAR(state, { text, color = 'success' }) {
      state.snackbar.show = true
      state.snackbar.text = text
      state.snackbar.color = color
    },
    HIDE_SNACKBAR(state) {
      state.snackbar.show = false
    }
  },
  actions: {
    toggleDrawer({ commit }) {
      commit('TOGGLE_DRAWER')
    },
    toggleDarkMode({ commit }) {
      commit('TOGGLE_DARK_MODE')
    },
    showLoading({ commit }) {
      commit('SET_LOADING', true)
    },
    hideLoading({ commit }) {
      commit('SET_LOADING', false)
    },
    showSnackbar({ commit }, payload) {
      commit('SHOW_SNACKBAR', payload)
    },
    hideSnackbar({ commit }) {
      commit('HIDE_SNACKBAR')
    }
  },
  getters: {
    drawer: state => state.drawer,
    darkMode: state => state.darkMode,
    loading: state => state.loading,
    snackbar: state => state.snackbar
  }
}

import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import store from './store'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'
import * as components from 'vuetify/components'
import * as directives from 'vuetify/directives'
import '@mdi/font/css/materialdesignicons.css'

const vuetify = createVuetify({
  components,
  directives,
  icons: {
    defaultSet: 'mdi',
  },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        colors: {
          primary: '#667eea',
          secondary: '#764ba2',
          success: '#4caf50',
          warning: '#ff9800',
          error: '#f44336',
          info: '#2196f3',
          surface: '#f5f7fa',
          background: '#ffffff',
        }
      },
      dark: {
        colors: {
          primary: '#8798f0',
          secondary: '#9d6fb8',
          surface: '#2d2d44',
          background: '#1a1a2e',
        }
      }
    }
  }
})

const app = createApp(App)

app.use(store)
app.use(router)
app.use(vuetify)

// FIX: Only enable performance monitoring in development with sampling
if (import.meta.env.DEV && localStorage.getItem('debug_performance') === 'true') {
  app.config.performance = true
  
  // Sample only 10% of renders to reduce overhead
  let renderCount = 0
  app.mixin({
    beforeUpdate() {
      this._updateTimestamp = performance.now()
    },
    updated() {
      renderCount++
      if (renderCount % 10 === 0) { // Log every 10th render
        const renderTime = performance.now() - this._updateTimestamp
        if (renderTime > 16) {
          console.warn(`Slow render: ${this.$options.name || 'Anonymous'} took ${renderTime.toFixed(2)}ms`)
        }
      }
    }
  })
}

// Global error handler with better performance
app.config.errorHandler = (err, instance, info) => {
  // Only log in development
  if (import.meta.env.DEV) {
    console.error('Global error:', err)
  }
}

app.mount('#app')

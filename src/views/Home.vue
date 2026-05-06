<template>
  <div>
    <v-row justify="center">
      <v-col cols="12" md="8">
        <v-card class="pa-6" elevation="2">
          <v-card-title class="text-h4 mb-4">
            Welcome to Vue Boilerplate
          </v-card-title>
          <v-card-text>
            <p class="text-body-1 mb-4">
              This is a comprehensive Vue.js boilerplate with Vuetify, Vuex, and Vue Router.
            </p>
            
            <v-divider class="my-4"></v-divider>
            
            <v-row>
              <v-col cols="12" sm="6">
                <v-card variant="outlined">
                  <v-card-title>
                    <v-icon class="mr-2">mdi-vuejs</v-icon>
                    Vue 3
                  </v-card-title>
                  <v-card-text>
                    Built with the latest Vue 3 Composition API and Options API support.
                  </v-card-text>
                </v-card>
              </v-col>
              <v-col cols="12" sm="6">
                <v-card variant="outlined">
                  <v-card-title>
                    <v-icon class="mr-2">mdi-vuetify</v-icon>
                    Vuetify 3
                  </v-card-title>
                  <v-card-text>
                    Beautiful Material Design components with dark mode support.
                  </v-card-text>
                </v-card>
              </v-col>
              <v-col cols="12" sm="6">
                <v-card variant="outlined">
                  <v-card-title>
                    <v-icon class="mr-2">mdi-router</v-icon>
                    Vue Router
                  </v-card-title>
                  <v-card-text>
                    Client-side routing with navigation guards and route protection.
                  </v-card-text>
                </v-card>
              </v-col>
              <v-col cols="12" sm="6">
                <v-card variant="outlined">
                  <v-card-title>
                    <v-icon class="mr-2">mdi-database</v-icon>
                    Vuex
                  </v-card-title>
                  <v-card-text>
                    Centralized state management with modules and persistence.
                  </v-card-text>
                </v-card>
              </v-col>
            </v-row>
          </v-card-text>
          
          <v-card-actions>
            <v-btn
              color="primary"
              variant="elevated"
              @click="showNotification"
            >
              Test Notification
            </v-btn>
            <v-spacer></v-spacer>
            <v-btn
              color="secondary"
              variant="outlined"
              to="/about"
            >
              Learn More
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import { mapActions } from 'vuex'

export default {
  name: 'Home',
  methods: {
    ...mapActions('app', ['showSnackbar']),
    showNotification() {
      this.showSnackbar({
        text: 'Hello from Vuex store!',
        color: 'success'
      })
    }
  }
}
</script>

<style scoped>
.text-h4 {
  font-weight: 700;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 16px;
}

:deep(.v-card) {
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  background: var(--v-theme-surface);
}

:deep(.v-card:hover) {
  box-shadow: 0 12px 28px rgba(0, 0, 0, 0.12);
  transform: translateY(-4px);
}

:deep(.v-card-title) {
  font-weight: 600;
  letter-spacing: 0.3px;
  display: flex;
  align-items: center;
}

:deep(.v-card-text) {
  line-height: 1.6;
  color: #555;
}

:deep(.v-btn) {
  font-weight: 600;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
  text-transform: uppercase;
}

:deep(.v-btn:hover:not(:disabled)) {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.2);
}

.text-body-1 {
  color: #666;
  font-size: 15px;
  line-height: 1.6;
}

:deep(.v-divider) {
  margin: 24px 0 !important;
  opacity: 0.3;
}
</style>

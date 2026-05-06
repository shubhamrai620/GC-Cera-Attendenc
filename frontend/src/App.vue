<template>
  <v-app theme="light">
    <v-app-bar v-if="isAuthenticated" app flat class="app-shell-bar">
      <div class="shell-brand" @click="$router.push('/punch')">
        <v-icon size="24" color="primary">mdi-fingerprint</v-icon>
        <span class="shell-title">CERA</span>
      </div>

      <div class="d-none d-md-flex desktop-nav">
        <v-btn
          v-for="item in menuItems"
          :key="item.title"
          :to="item.to"
          variant="text"
          class="desktop-nav-btn"
        >
          <v-icon start size="18">{{ item.icon }}</v-icon>
          {{ item.title }}
        </v-btn>
      </div>

      <v-spacer></v-spacer>

      <div class="shell-actions">
        <v-menu location="bottom end">
          <template v-slot:activator="{ props }">
            <v-btn v-bind="props" variant="text" class="user-trigger">
              <v-avatar size="34" class="user-avatar">
                {{ getUserInitials() }}
              </v-avatar>
            </v-btn>
          </template>

          <v-card min-width="220" class="user-menu">
            <v-card-text class="pb-2">
              <div class="menu-user-name">{{ currentUser?.name || 'User' }}</div>
              <div class="menu-user-email">{{ currentUser?.email || 'user@example.com' }}</div>
            </v-card-text>
            <v-divider></v-divider>
            <v-list density="comfortable" nav>
              <v-list-item @click="handleLogout">
                <template v-slot:prepend>
                  <v-icon>mdi-logout</v-icon>
                </template>
                <v-list-item-title>Logout</v-list-item-title>
              </v-list-item>
            </v-list>
          </v-card>
        </v-menu>
      </div>
    </v-app-bar>

    <v-main :class="mainClass">
      <div v-if="bootstrapping" class="app-boot">
        <div class="boot-card">
          <v-progress-circular indeterminate color="primary" size="36"></v-progress-circular>
          <div class="boot-text">Loading application...</div>
        </div>
      </div>
      <!-- FIX: Remove keep-alive or add max limit -->
      <router-view v-else />

      <div v-if="!bootstrapping" class="app-credit">
        <span>Powered by sheetify</span>
        <span class="credit-separator">|</span>
        <span>Made by ShCityFi</span>
      </div>
    </v-main>

    <v-bottom-navigation
      v-if="isAuthenticated"
      app
      grow
      class="mobile-bottom-nav d-md-none"
      :model-value="$route.path"
    >
      <v-btn
        v-for="item in menuItems"
        :key="item.title"
        :value="item.to"
        @click="$router.push(item.to)"
      >
        <v-icon>{{ item.icon }}</v-icon>
        <span>{{ item.shortTitle || item.title }}</span>
      </v-btn>
    </v-bottom-navigation>

    <v-overlay v-model="loading" class="align-center justify-center">
      <v-progress-circular indeterminate size="56"></v-progress-circular>
    </v-overlay>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000">
      {{ snackbar.text }}
      <template v-slot:actions>
        <v-btn variant="text" @click="hideSnackbar">Close</v-btn>
      </template>
    </v-snackbar>
    <v-snackbar v-model="hasError" color="error" timeout="5000" location="top">
      {{ errorMessage }}
      <template v-slot:actions>
        <v-btn variant="text" @click="hasError = false">Close</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import api from '../api-utils'

export default {
  name: 'App',
  data() {
    return {
      authState: {
        isAuthenticated: false,
        user: null
      },
      bootstrapping: true,
      hasError: false,  // ADD THIS
      errorMessage: '',  // ADD THIS
      _cachedMenuItems: null,
      _adminFlag: null
    }
  },
  computed: {
    ...mapGetters('app', ['loading', 'snackbar']),
    isAuthenticated() {
      return this.authState.isAuthenticated
    },
    currentUser() {
      return this.authState.user
    },
    isAdmin() {
      return this.currentUser?.role === 'admin'
    },
    // FIX: Memoize menuItems
    menuItems() {
      if (this._cachedMenuItems && this._adminFlag === this.isAdmin) {
        return this._cachedMenuItems
      }
      this._adminFlag = this.isAdmin
      const items = [
        { title: 'Attendance', shortTitle: 'Attendance', icon: 'mdi-hand-back-right', to: '/punch' },
        { title: 'Leave Requests', shortTitle: 'Leave', icon: 'mdi-calendar-account-outline', to: '/leave' }
      ]
      if (this.isAdmin) {
        items.push({ title: 'Settings', shortTitle: 'Settings', icon: 'mdi-cog-outline', to: '/admin' })
      }
      this._cachedMenuItems = items
      return items
    },
    mainClass() {
      return this.isAuthenticated ? 'main-authenticated' : 'main-unauthenticated'
    }
  },
  watch: {
    $route: {
      immediate: true,
      handler() {
        this.syncAuthState()
      }
    }
  },
  mounted() {
    this.bootstrapApp()
    window.addEventListener('auth-changed', this.syncAuthState)
    window.addEventListener('storage', this.syncAuthState)
  },
  beforeUnmount() {
    window.removeEventListener('auth-changed', this.syncAuthState)
    window.removeEventListener('storage', this.syncAuthState)
  },
  methods: {
    ...mapActions('app', ['hideSnackbar']),
    async bootstrapApp() {
      this.bootstrapping = true
      try {
        if (api.auth.isAuthenticated()) {
          await api.auth.restoreSession()
        }
      } finally {
        this.syncAuthState()
        this.bootstrapping = false
      }
    },
    syncAuthState() {
      this.authState = {
        isAuthenticated: api.auth.isAuthenticated(),
        user: api.auth.getCurrentUser()
      }
    },
    async handleLogout() {
      try {
        await api.auth.logout()
      } catch (err) {
        console.error('Logout error:', err)
      }

      this.syncAuthState()
      this.$router.push('/')
    },
    getUserInitials() {
      const user = this.currentUser
      if (!user?.name) return 'U'
      const names = user.name.trim().split(/\s+/)
      return (names[0]?.charAt(0) + (names[1]?.charAt(0) || '')).toUpperCase()
    }
  }
}
</script>

<style>
#app {
  font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.app-shell-bar {
  background: rgba(255, 255, 255, 0.72) !important;
  border: 1px solid rgba(148, 163, 184, 0.18);
  box-shadow: 0 12px 30px rgba(15, 23, 42, 0.06);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  padding-inline: 12px;
  margin: 10px 12px 0;
  border-radius: 18px !important;
}

.shell-brand {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding-left: 8px;
}

.shell-title {
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  color: #0f172a;
}

.desktop-nav {
  margin-left: 24px;
  gap: 4px;
}

.desktop-nav-btn {
  min-height: 40px;
  border-radius: 10px;
  color: #475569;
  font-weight: 600;
  text-transform: none;
}

.desktop-nav-btn:hover {
  background: #f1f5f9;
}

.shell-actions {
  display: flex;
  align-items: center;
  gap: 6px;
}

.user-trigger {
  min-width: 44px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.54);
}

.user-avatar {
  background: #0f4c81 !important;
  color: #fff;
  font-weight: 700;
}

.user-menu {
  border-radius: 16px !important;
}

.menu-user-name {
  font-weight: 700;
  color: #0f172a;
}

.menu-user-email {
  margin-top: 4px;
  color: #64748b;
  font-size: 0.9rem;
}

.main-authenticated {
  min-height: calc(100vh - 64px);
  padding: 96px 14px 88px;
  background: #f8fafc;
}

.main-unauthenticated {
  min-height: 100vh;
  padding: 0 !important;
  background: #f8fafc;
}

.app-boot {
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: center;
  justify-content: center;
}

.boot-card {
  min-width: 220px;
  padding: 24px;
  border: 1px solid #e5e7eb;
  border-radius: 16px;
  background: #ffffff;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.boot-text {
  color: #475569;
  font-size: 0.95rem;
  font-weight: 600;
}

.app-credit {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 28px;
  padding: 12px 0 4px;
  color: #64748b;
  font-size: 0.8rem;
  font-weight: 500;
}

.credit-separator {
  opacity: 0.6;
}

.mobile-bottom-nav {
  border-top: 1px solid #e5e7eb;
  background: rgba(255, 255, 255, 0.86) !important;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
}

:deep(.mobile-bottom-nav .v-btn) {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: none;
}

:deep(.v-snackbar) {
  border-radius: 10px;
}

:deep(.v-overlay) {
  background: rgba(15, 23, 42, 0.2);
}

:deep(.v-progress-circular) {
  color: #0f4c81 !important;
}

@media (min-width: 960px) {
  .main-authenticated {
    padding: 108px 24px 28px;
  }
}
</style>

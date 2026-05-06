<template>
  <v-app :theme="darkMode ? 'dark' : 'light'">
    <!-- Professional Header/Navbar -->
    <v-app-bar v-if="isAuthenticated" app color="surface" elevation="1" class="navbar-container">
      <template v-slot:prepend>
        <div class="d-flex align-center gap-3">
          <v-icon color="primary" size="32" class="ml-2">mdi-fingerprint</v-icon>
          <span class="text-h6 font-weight-bold d-none d-md-block">CERA Attendance</span>
        </div>
      </template>

      <!-- Horizontal Navigation (visible on desktop) -->
      <div class="d-none d-md-flex gap-1 ml-12 flex-grow-1">
        <v-btn
          v-for="item in menuItems"
          :key="item.title"
          :to="item.to"
          variant="text"
          class="nav-btn"
        >
          <v-icon start size="small">{{ item.icon }}</v-icon>
          {{ item.title }}
        </v-btn>
      </div>

      <v-spacer></v-spacer>

      <!-- Right side actions -->
      <div class="d-flex align-center gap-2">
        <v-btn icon size="small" @click="toggleDarkMode" class="mr-2">
          <v-icon>{{ darkMode ? 'mdi-brightness-7' : 'mdi-brightness-4' }}</v-icon>
        </v-btn>

        <!-- User Menu Dropdown -->
        <v-menu location="bottom end">
          <template v-slot:activator="{ props }">
            <div v-bind="props" class="d-flex align-center cursor-pointer pa-2 rounded">
              <v-avatar color="primary" size="40" class="font-weight-bold">
                {{ getUserInitials() }}
              </v-avatar>
              <v-icon size="20" class="ml-1">mdi-chevron-down</v-icon>
            </div>
          </template>

          <v-list class="py-2" min-width="200">
            <v-list-item class="px-4 py-2" disabled>
              <div class="text-caption font-weight-bold">{{ currentUser?.name || 'User' }}</div>
              <div class="text-caption text-grey-darken-1">{{ currentUser?.email || 'user@example.com' }}</div>
            </v-list-item>
            <v-divider class="my-2"></v-divider>
            <v-list-item link @click="handleLogout">
              <template v-slot:prepend>
                <v-icon>mdi-logout</v-icon>
              </template>
              <v-list-item-title>Logout</v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>

        <!-- Mobile Menu Button -->
        <v-btn icon class="d-md-none" @click="mobileMenuOpen = !mobileMenuOpen">
          <v-icon>mdi-menu</v-icon>
        </v-btn>
      </div>
    </v-app-bar>

    <!-- Mobile Drawer Menu -->
    <v-navigation-drawer
      v-if="isAuthenticated"
      v-model="mobileMenuOpen"
      temporary
      location="right"
      width="280"
    >
      <template v-slot:prepend>
        <v-list-item>
          <v-list-item-title class="text-h6 font-weight-bold">Menu</v-list-item-title>
        </v-list-item>
        <v-divider></v-divider>
      </template>

      <v-list nav>
        <v-list-item
          v-for="item in menuItems"
          :key="item.title"
          :to="item.to"
          link
          @click="mobileMenuOpen = false"
        >
          <template v-slot:prepend>
            <v-icon>{{ item.icon }}</v-icon>
          </template>
          <v-list-item-title>{{ item.title }}</v-list-item-title>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <!-- Main Content -->
    <v-main :class="isAuthenticated ? 'main-authenticated' : 'main-unauthenticated'">
      <router-view />
    </v-main>

    <!-- Loading Overlay -->
    <v-overlay v-model="loading" class="align-center justify-center">
      <v-progress-circular indeterminate size="64"></v-progress-circular>
    </v-overlay>

    <!-- Snackbar Notifications -->
    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="3000">
      {{ snackbar.text }}
      <template v-slot:actions>
        <v-btn variant="text" @click="hideSnackbar">Close</v-btn>
      </template>
    </v-snackbar>
  </v-app>
</template>

<script>
import { mapGetters, mapActions } from 'vuex'
import api from '../api-utils'

export default {
  name: 'App',
  computed: {
    ...mapGetters('app', ['darkMode', 'loading', 'snackbar']),
    isAuthenticated() {
      return api.auth.isAuthenticated()
    },
    currentUser() {
      return api.auth.getCurrentUser()
    },
    isAdmin() {
      return this.currentUser?.role === 'admin'
    },
    menuItems() {
      const items = [
        { title: 'Punch In/Out', icon: 'mdi-hand-back-right', to: '/punch' },
        { title: 'Monthly Attendance', icon: 'mdi-calendar-month', to: '/attendance' }
      ]
      if (this.isAdmin) {
        items.push({ title: 'Admin Panel', icon: 'mdi-shield-account', to: '/admin' })
      }
      return items
    }
  },
  data() {
    return {
      mobileMenuOpen: false,
    }
  },
  methods: {
    ...mapActions('app', ['toggleDarkMode', 'hideSnackbar']),
    async handleLogout() {
      try {
        await api.auth.logout()
      } catch (err) {
        console.error('Logout error:', err)
      }
      this.$router.push('/')
    },
    getUserInitials() {
      const user = this.currentUser
      if (!user?.name) return 'U'
      const names = user.name.split(' ')
      return (names[0]?.charAt(0) + (names[1]?.charAt(0) || '')).toUpperCase()
    }
  }
}
</script>

<style>
#app {
  font-family: 'Roboto', sans-serif;
}

:deep(.navbar-container) {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px -1px rgba(0, 0, 0, 0.04);
  transition: all 0.3s ease;
}

:deep(.v-app-bar) {
  background: linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%) !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

:deep(.v-app-bar .v-toolbar-title) {
  font-weight: 700;
  letter-spacing: 0.5px;
  font-size: 20px !important;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.nav-btn {
  text-transform: none;
  font-weight: 500;
  font-size: 0.9rem;
  color: #2c3e50;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
}

.nav-btn::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 3px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 2px;
  transition: width 0.3s ease;
}

.nav-btn:hover::after {
  width: 100%;
}

.nav-btn:hover {
  background-color: rgba(102, 126, 234, 0.08);
  color: #667eea;
}

:deep(.v-btn[active]) {
  color: #667eea !important;
  font-weight: 600;
}

:deep(.v-btn[active]::after) {
  width: 100% !important;
}

.cursor-pointer {
  cursor: pointer;
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 8px;
}

.cursor-pointer:hover {
  background-color: rgba(102, 126, 234, 0.12);
  transform: translateY(-1px);
}

:deep(.v-avatar) {
  font-weight: 600;
  font-size: 0.9rem;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.3);
}

:deep(.v-navigation-drawer) {
  border-right: none;
  background: var(--v-surface-base);
  box-shadow: 1px 0 3px 0 rgba(0, 0, 0, 0.08);
}

:deep(.v-navigation-drawer .v-list-item) {
  border-radius: 8px;
  margin: 4px 8px;
  transition: all 0.2s ease;
  font-weight: 500;
}

:deep(.v-navigation-drawer .v-list-item:hover) {
  background-color: rgba(102, 126, 234, 0.1);
  transform: translateX(4px);
}

:deep(.v-navigation-drawer .v-list-item--active) {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%);
  border-left: 4px solid #667eea;
  padding-left: calc(1rem - 4px);
  font-weight: 600;
}

:deep(.v-list-item-title) {
  letter-spacing: 0.3px;
}

:deep(.v-menu-content) {
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.12);
  border: none;
}

:deep(.v-snackbar) {
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.16);
}

:deep(.v-overlay) {
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(2px);
}

:deep(.v-progress-circular) {
  color: #667eea !important;
}

.main-authenticated {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: calc(100vh - 64px);
  padding: 32px 24px;
}

.main-unauthenticated {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 0 !important;
}

:deep(.v-divider) {
  opacity: 0.5;
}

:deep(.gap-1) {
  gap: 0.25rem;
}

:deep(.gap-2) {
  gap: 0.5rem;
}

:deep(.gap-3) {
  gap: 1rem;
}

/* Dark mode adjustments */
:deep(.v-theme--dark) .navbar-container {
  background: linear-gradient(135deg, #1e1e2e 0%, #2d2d44 100%);
}

:deep(.v-theme--dark .v-app-bar) {
  background: linear-gradient(135deg, #2d2d44 0%, #383854 100%) !important;
}

:deep(.v-theme--dark .nav-btn) {
  color: #e0e0e0;
}

:deep(.v-theme--dark .nav-btn:hover) {
  background-color: rgba(102, 126, 234, 0.15);
  color: #9bb8ed;
}

:deep(.v-theme--dark .main-authenticated) {
  background: linear-gradient(135deg, #1a1a2e 0%, #2d2d44 100%);
}

:deep(.v-theme--dark .main-unauthenticated) {
  background: linear-gradient(135deg, #1a1a2e 0%, #2d2d44 100%);
}

:deep(.v-theme--dark .cursor-pointer:hover) {
  background-color: rgba(102, 126, 234, 0.2);
}
</style>

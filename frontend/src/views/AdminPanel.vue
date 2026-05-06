<template>
  <div class="admin-page">
    <!-- Hero section (keep as is but add v-once) -->
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card class="hero-card" elevation="0">
          <v-card-text class="pa-6 pa-md-8">
            <div class="hero-layout">
              <div>
                <div class="eyebrow">Settings</div>
                <h1 class="hero-title">Administration</h1>
                <p class="hero-subtitle">Manage users and office locations from one place.</p>
              </div>
              <div class="hero-stats">
                <div class="hero-stat">
                  <span class="hero-stat-label">Users</span>
                  <span class="hero-stat-value">{{ users.length }}</span>
                </div>
                <div class="hero-stat">
                  <span class="hero-stat-label">Locations</span>
                  <span class="hero-stat-value">{{ locations.length }}</span>
                </div>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Tabs -->
    <v-row class="mb-6">
      <v-col cols="12">
        <v-tabs v-model="activeTab" class="panel-tabs" color="primary">
          <v-tab value="users">
            <v-icon class="mr-2">mdi-account-group-outline</v-icon>
            Users
          </v-tab>
          <v-tab value="locations">
            <v-icon class="mr-2">mdi-map-marker-radius-outline</v-icon>
            Locations
          </v-tab>
        </v-tabs>
      </v-col>
    </v-row>

    <v-window v-model="activeTab">
      <!-- USERS TAB -->
      <v-window-item value="users">
        <v-row class="mb-4">
          <v-col cols="12" sm="6" md="3">
            <v-card class="summary-card" elevation="0">
              <v-card-text class="pa-5">
                <div class="summary-label">Active Users</div>
                <div class="summary-value">{{ activeUsersCount }}</div>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-card class="summary-card" elevation="0">
              <v-card-text class="pa-5">
                <div class="summary-label">Admins</div>
                <div class="summary-value">{{ adminUsersCount }}</div>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-card class="summary-card" elevation="0">
              <v-card-text class="pa-5">
                <div class="summary-label">Levels In Use</div>
                <div class="summary-value">{{ levelOptions.length }}</div>
              </v-card-text>
            </v-card>
          </v-col>
          <v-col cols="12" sm="6" md="3">
            <v-card class="summary-card" elevation="0">
              <v-card-text class="pa-5">
                <div class="summary-label">Managers</div>
                <div class="summary-value">{{ managerUsersCount }}</div>
              </v-card-text>
            </v-card>
          </v-col>
        </v-row>

        <v-card class="panel-card" elevation="0">
          <v-card-title class="panel-title">
            <div>
              <div class="panel-heading">User Management</div>
              <div class="panel-caption">Level is now included directly in the user table and form.</div>
            </div>
            <div class="panel-actions">
              <!-- FIX: Debounced search with @input instead of v-model directly -->
              <v-text-field
                :model-value="userSearch"
                label="Search users"
                variant="outlined"
                density="compact"
                hide-details
                prepend-inner-icon="mdi-magnify"
                class="search-field"
                @update:model-value="onUserSearchInput"
              ></v-text-field>
              <v-btn color="primary" class="primary-btn" @click="openNewUserDialog">
                <v-icon start>mdi-plus</v-icon>
                Add User
              </v-btn>
            </div>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pa-0">
            <!-- FIX: Add virtual scrolling for large datasets -->
            <v-virtual-scroll
              v-if="filteredUsers.length > 100"
              :items="filteredUsers"
              :height="500"
              item-height="72"
            >
              <template v-slot:default="{ item }">
                <v-list-item :key="item.id" class="user-list-item">
                  <template v-slot:prepend>
                    <div class="name-cell">
                      <div class="name-main">{{ item.name }}</div>
                      <div class="name-sub">{{ item.email }}</div>
                    </div>
                  </template>
                  <template v-slot:append>
                    <v-chip size="small" variant="tonal" :color="getRoleColor(item.role)" class="chip-strong">
                      {{ item.role || 'employee' }}
                    </v-chip>
                    <span class="text-strong ml-3">{{ item.level || '--' }}</span>
                    <span class="text-strong ml-3">{{ item.reportsTo || '--' }}</span>
                    <span class="text-strong ml-3">{{ item.managerName || '--' }}</span>
                    <v-chip size="small" :color="item.isActive ? 'success' : 'grey'" variant="tonal" class="chip-strong ml-3">
                      {{ item.isActive ? 'Active' : 'Inactive' }}
                    </v-chip>
                    <div class="row-actions ml-3">
                      <v-btn icon variant="text" size="small" @click="editUser(item)">
                        <v-icon>mdi-pencil-outline</v-icon>
                      </v-btn>
                      <v-btn icon variant="text" size="small" color="error" @click="deleteUser(item)">
                        <v-icon>mdi-delete-outline</v-icon>
                      </v-btn>
                    </div>
                  </template>
                </v-list-item>
              </template>
            </v-virtual-scroll>
            <!-- Regular table for smaller datasets -->
            <v-data-table
              v-else
              :headers="userHeaders"
              :items="filteredUsers"
              :loading="loadingUsers"
              density="comfortable"
              class="data-table"
            >
              <template v-slot:item.name="{ item }">
                <div class="name-cell">
                  <div class="name-main">{{ item.name }}</div>
                  <div class="name-sub">{{ item.email }}</div>
                </div>
              </template>
              <template v-slot:item.role="{ item }">
                <v-chip size="small" variant="tonal" :color="getRoleColor(item.role)" class="chip-strong">
                  {{ item.role || 'employee' }}
                </v-chip>
              </template>
              <template v-slot:item.level="{ item }">
                <span class="text-strong">{{ item.level || '--' }}</span>
              </template>
              <template v-slot:item.reportsTo="{ item }">
                <span class="text-strong">{{ item.reportsTo || '--' }}</span>
              </template>
              <template v-slot:item.managerName="{ item }">
                <span class="text-strong">{{ item.managerName || '--' }}</span>
              </template>
              <template v-slot:item.isActive="{ item }">
                <v-chip size="small" :color="item.isActive ? 'success' : 'grey'" variant="tonal" class="chip-strong">
                  {{ item.isActive ? 'Active' : 'Inactive' }}
                </v-chip>
              </template>
              <template v-slot:item.actions="{ item }">
                <div class="row-actions">
                  <v-btn icon variant="text" size="small" @click="editUser(item)">
                    <v-icon>mdi-pencil-outline</v-icon>
                  </v-btn>
                  <v-btn icon variant="text" size="small" color="error" @click="deleteUser(item)">
                    <v-icon>mdi-delete-outline</v-icon>
                  </v-btn>
                </div>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-window-item>

      <v-window-item value="locations">
        <v-card class="panel-card" elevation="0">
          <v-card-title class="panel-title">
            <div>
              <div class="panel-heading">Office Locations</div>
              <div class="panel-caption">Keep geofencing points clean and easy to maintain.</div>
            </div>

            <v-btn color="primary" class="primary-btn" @click="openNewLocationDialog">
              <v-icon start>mdi-plus</v-icon>
              Add Location
            </v-btn>
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text class="pa-0">
            <v-data-table
              :headers="locationHeaders"
              :items="locations"
              :loading="loadingLocations"
              density="comfortable"
              class="data-table"
            >
              <template v-slot:item.name="{ item }">
                <div class="name-cell">
                  <div class="name-main">{{ item.name }}</div>
                  <div class="name-sub">{{ item.address || [item.area, item.district].filter(Boolean).join(', ') || 'No address info' }}</div>
                </div>
              </template>

              <template v-slot:item.radius="{ item }">
                <span class="text-strong">{{ item.radius }} m</span>
              </template>

              <template v-slot:item.isActive="{ item }">
                <v-chip size="small" :color="item.isActive ? 'success' : 'grey'" variant="tonal" class="chip-strong">
                  {{ item.isActive ? 'Active' : 'Inactive' }}
                </v-chip>
              </template>

              <template v-slot:item.actions="{ item }">
                <div class="row-actions">
                  <v-btn icon variant="text" size="small" @click="editLocation(item)">
                    <v-icon>mdi-pencil-outline</v-icon>
                  </v-btn>
                  <v-btn icon variant="text" size="small" color="error" @click="deleteLocation(item)">
                    <v-icon>mdi-delete-outline</v-icon>
                  </v-btn>
                </div>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-window-item>

    </v-window>

    <v-dialog v-model="showUserDialog" max-width="760">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">
          {{ editingUser ? 'Edit User' : 'Add User' }}
        </v-card-title>

        <v-divider></v-divider>

        <v-card-text class="pa-6">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="userForm.name" label="Full Name" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="userForm.email" label="Email Address" type="email" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field
                v-model="userForm.password"
                :label="editingUser ? 'Password (leave blank to keep current)' : 'Password'"
                type="password"
                variant="outlined"
              ></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-select v-model="userForm.role" :items="roleOptions" label="Role" variant="outlined"></v-select>
            </v-col>

            <v-col cols="12" md="6">
              <v-combobox
                v-model="userForm.level"
                :items="levelOptions"
                label="Level"
                variant="outlined"
                clearable
                hint="Choose an existing level or type a new one"
                persistent-hint
              ></v-combobox>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="userForm.jobTitle" label="Job Title" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="userForm.area" label="Area" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="userForm.district" label="District" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="userForm.reportsTo" label="Manager Email" type="email" variant="outlined" hint="Email of the manager this user reports to" persistent-hint></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="userForm.managerName" label="Manager Name" variant="outlined" hint="Name of the manager this user reports to" persistent-hint readonly></v-text-field>
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="userForm.isActive"
                color="success"
                inset
                label="User is active"
                hide-details
              ></v-switch>
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="userForm.location_not_req"
                color="primary"
                inset
                label="Location not required"
                hide-details
              ></v-switch>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="px-6 pb-6">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="closeUserDialog">Cancel</v-btn>
          <v-btn color="primary" class="primary-btn" @click="saveUser">Save User</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="showLocationDialog" max-width="720">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">
          {{ editingLocation ? 'Edit Location' : 'Add Location' }}
        </v-card-title>

        <v-divider></v-divider>

        <v-card-text class="pa-6">
          <v-row>
            <v-col cols="12" md="6">
              <v-text-field v-model="locationForm.name" label="Location Name" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model.number="locationForm.radius" label="Radius (meters)" type="number" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model.number="locationForm.latitude" label="Latitude" type="number" step="0.000001" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model.number="locationForm.longitude" label="Longitude" type="number" step="0.000001" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="locationForm.area" label="Area" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12" md="6">
              <v-text-field v-model="locationForm.district" label="District" variant="outlined"></v-text-field>
            </v-col>

            <v-col cols="12">
              <v-switch
                v-model="locationForm.isActive"
                color="success"
                inset
                label="Location is active"
                hide-details
              ></v-switch>
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="px-6 pb-6">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="closeLocationDialog">Cancel</v-btn>
          <v-btn color="primary" class="primary-btn" @click="saveLocation">Save Location</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="confirmDialog.show" max-width="400">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">Confirm Delete</v-card-title>
        <v-card-text class="px-6 pt-2">{{ confirmDialog.message }}</v-card-text>
        <v-card-actions class="px-6 pb-6">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="confirmDialog.show = false">Cancel</v-btn>
          <v-btn color="error" @click="confirmDelete">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="4000">
      {{ snackbar.text }}
    </v-snackbar>
  </div>
</template>

<script>
import api from '../../api-utils'
import { ROLE_OPTIONS } from '../constants'
import { debounce } from '../utils/performance'

const emptyUserForm = () => ({
  name: '',
  email: '',
  password: '',
  role: 'employee',
  level: '',
  jobTitle: '',
  district: '',
  area: '',
  reportsTo: '',
  managerName: '',
  isActive: true,
  location_not_req: false
})

const emptyLocationForm = () => ({
  name: '',
  latitude: '',
  longitude: '',
  radius: 100,
  area: '',
  district: '',
  isActive: true
})

export default {
  name: 'AdminPanel',
  data() {
    return {
      activeTab: 'users',
      loadingUsers: false,
      loadingLocations: false,
      users: [],
      locations: [],
      userSearch: '',
      debouncedUserSearch: '',
      roleOptions: ROLE_OPTIONS, // FIX: Use imported constant
      userHeaders: [
        { title: 'User', key: 'name', sortable: true },
        { title: 'Role', key: 'role', sortable: true },
        { title: 'Level', key: 'level', sortable: true },
        { title: 'Area', key: 'area', sortable: true },
        { title: 'Manager Email', key: 'reportsTo', sortable: true },
        { title: 'Manager Name', key: 'managerName', sortable: true },
        { title: 'Status', key: 'isActive', sortable: true },
        { title: 'Actions', key: 'actions', sortable: false, width: '110px' }
      ],
      locationHeaders: [
        { title: 'Location', key: 'name', sortable: true },
        { title: 'Radius', key: 'radius', sortable: true },
        { title: 'Area', key: 'area', sortable: true },
        { title: 'District', key: 'district', sortable: true },
        { title: 'Status', key: 'isActive', sortable: true },
        { title: 'Actions', key: 'actions', sortable: false, width: '110px' }
      ],
      showUserDialog: false,
      showLocationDialog: false,
      editingUser: null,
      editingLocation: null,
      userForm: emptyUserForm(),
      locationForm: emptyLocationForm(),
      snackbar: { show: false, text: '', color: 'success' },
      confirmDialog: { show: false, message: '', callback: null },
      // FIX: Cached computed values
      _cachedLevelOptions: null,
      _lastUsersHash: null
    }
  },
  computed: {
    filteredUsers() {
      const search = this.debouncedUserSearch.toLowerCase().trim()
      
      if (!search) return this.users
      
      return this.users.filter(user => {
        return (
          (user.name || '').toLowerCase().includes(search) ||
          (user.email || '').toLowerCase().includes(search) ||
          (user.level || '').toLowerCase().includes(search) ||
          (user.jobTitle || '').toLowerCase().includes(search)
        )
      })
    },
    // FIX: Memoized level options
    levelOptions() {
      const usersHash = JSON.stringify(this.users.map(u => u.level).sort())
      if (this._cachedLevelOptions && this._lastUsersHash === usersHash) {
        return this._cachedLevelOptions
      }
      this._lastUsersHash = usersHash
      this._cachedLevelOptions = [...new Set(
        this.users
          .map((user) => String(user.level || '').trim())
          .filter(Boolean)
      )].sort((a, b) => a.localeCompare(b))
      return this._cachedLevelOptions
    },
    activeUsersCount() {
      return this.users.filter((user) => user.isActive).length
    },
    adminUsersCount() {
      return this.users.filter((user) => user.role === 'admin').length
    },
    managerUsersCount() {
      const managerRoles = ['manager', 'senior manager', 'operation head']
      return this.users.filter((user) => managerRoles.includes(String(user.role || '').toLowerCase())).length
    }
  },
  mounted() {
    this.loadUsers()
    this.loadLocations()
    // FIX: Create debounced search handler
    this.debouncedSearchHandler = debounce((value) => {
      this.debouncedUserSearch = value
    }, 300)
  },
  beforeUnmount() {
    // Cleanup
    if (this.debouncedSearchHandler?.cancel) {
      this.debouncedSearchHandler.cancel()
    }
  },
  watch: {
    // Watch for changes in manager email to auto-populate manager name
    'userForm.reportsTo': function(newEmail) {
      if (newEmail && newEmail.trim()) {
        this.populateManagerName(newEmail.trim())
      } else {
        this.userForm.managerName = ''
      }
    }
  },
  methods: {
    // FIX: Debounced search input handler
    onUserSearchInput(value) {
      this.userSearch = value
      this.debouncedSearchHandler(value)
    },
    getRoleColor(role) {
      const colors = {
        admin: 'error',
        manager: 'warning',
        'senior manager': 'orange',
        'operation head': 'purple',
        employee: 'primary'
      }
      return colors[role?.toLowerCase()] || 'primary'
    },
    openNewUserDialog() {
      this.editingUser = null
      this.userForm = emptyUserForm()
      this.showUserDialog = true
    },
    closeUserDialog() {
      this.showUserDialog = false
      this.editingUser = null
      this.userForm = emptyUserForm()
    },
    openNewLocationDialog() {
      this.editingLocation = null
      this.locationForm = emptyLocationForm()
      this.showLocationDialog = true
    },
    closeLocationDialog() {
      this.showLocationDialog = false
      this.editingLocation = null
      this.locationForm = emptyLocationForm()
    },
    async loadUsers() {
      this.loadingUsers = true
      try {
        const result = await api.users.getAll()
        this.users = result.users || []
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to load users', 'error')
      } finally {
        this.loadingUsers = false
      }
    },
    async loadLocations() {
      this.loadingLocations = true
      try {
        const result = await api.locations.getAll()
        this.locations = result.data || []
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to load locations', 'error')
      } finally {
        this.loadingLocations = false
      }
    },
    editUser(user) {
      this.editingUser = user
      this.userForm = {
        name: user.name || '',
        email: user.email || '',
        password: '',
        role: user.role || 'employee',
        level: user.level || '',
        jobTitle: user.jobTitle || '',
        district: user.district || '',
        area: user.area || '',
        reportsTo: user.reportsTo || '',
        managerName: user.managerName || '',
        isActive: user.isActive !== false,
        location_not_req: !!user.location_not_req
      }
      this.showUserDialog = true
    },
    async saveUser() {
      const payload = {
        name: this.userForm.name?.trim(),
        email: this.userForm.email?.trim(),
        role: this.userForm.role,
        level: this.userForm.level?.trim() || '',
        jobTitle: this.userForm.jobTitle?.trim() || '',
        district: this.userForm.district?.trim() || '',
        area: this.userForm.area?.trim() || '',
        reportsTo: this.userForm.reportsTo?.trim() || '',
        managerName: this.userForm.managerName?.trim() || '',
        isActive: this.userForm.isActive,
        location_not_req: this.userForm.location_not_req
      }

      if (!this.editingUser || this.userForm.password?.trim()) {
        payload.password = this.userForm.password?.trim() || ''
      }

      try {
        if (this.editingUser) {
          await api.users.update(this.editingUser.id, payload)
          this.showSnackbar('User updated successfully', 'success')
        } else {
          await api.users.create(payload)
          this.showSnackbar('User created successfully', 'success')
        }

        this.closeUserDialog()
        await this.loadUsers()
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to save user', 'error')
      }
    },
    deleteUser(user) {
      this.askConfirm(`Delete user "${user.name}"? This action cannot be undone.`, async () => {
        await api.users.delete(user.id)
        this.showSnackbar('User deleted successfully', 'success')
        await this.loadUsers()
      })
    },
    editLocation(location) {
      this.editingLocation = location
      this.locationForm = {
        name: location.name || '',
        latitude: location.latitude || '',
        longitude: location.longitude || '',
        radius: location.radius || 100,
        area: location.area || '',
        district: location.district || '',
        isActive: location.isActive !== false
      }
      this.showLocationDialog = true
    },
    async saveLocation() {
      const locationData = {
        locationName: this.locationForm.name?.trim(),
        latitude: this.locationForm.latitude,
        longitude: this.locationForm.longitude,
        radius: this.locationForm.radius,
        isActive: this.locationForm.isActive,
        area: this.locationForm.area?.trim() || '',
        district: this.locationForm.district?.trim() || ''
      }

      try {
        if (this.editingLocation) {
          await api.locations.update(this.editingLocation.id, locationData)
          this.showSnackbar('Location updated successfully', 'success')
        } else {
          await api.locations.add(locationData)
          this.showSnackbar('Location created successfully', 'success')
        }

        this.closeLocationDialog()
        await this.loadLocations()
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to save location', 'error')
      }
    },
    deleteLocation(location) {
      this.askConfirm(`Delete location "${location.name}"? This action cannot be undone.`, async () => {
        await api.locations.delete(location.id)
        this.showSnackbar('Location deleted successfully', 'success')
        await this.loadLocations()
      })
    },
    askConfirm(message, callback) {
      this.confirmDialog = { show: true, message, callback }
    },
    async confirmDelete() {
      const callback = this.confirmDialog.callback
      this.confirmDialog.show = false

      if (!callback) return

      try {
        await callback()
      } catch (err) {
        this.showSnackbar(err.message || 'Delete failed', 'error')
      }
    },
    showSnackbar(text, color) {
      this.snackbar = { show: true, text, color }
    },
    async populateManagerName(email) {
      try {
        // Find user by email in the existing users list
        const manager = this.users.find(user => 
          user.email && user.email.toLowerCase() === email.toLowerCase()
        )
        
        if (manager) {
          this.userForm.managerName = manager.name || ''
        } else {
          // If not found in local list, try to fetch from backend
          const result = await api.users.getAll()
          const allUsers = result.users || []
          const managerFromBackend = allUsers.find(user => 
            user.email && user.email.toLowerCase() === email.toLowerCase()
          )
          
          if (managerFromBackend) {
            this.userForm.managerName = managerFromBackend.name || ''
          } else {
            this.userForm.managerName = ''
          }
        }
      } catch (error) {
        console.error('Error populating manager name:', error)
        this.userForm.managerName = ''
      }
    }
  }
}
</script>

<style scoped>
.admin-page {
  padding: 0;
}

.hero-card,
.panel-card,
.summary-card,
.dialog-card {
  border-radius: 20px !important;
  border: 1px solid rgba(23, 50, 77, 0.08);
  background:
    radial-gradient(circle at top right, rgba(39, 103, 255, 0.08), transparent 28%),
    linear-gradient(180deg, #ffffff 0%, #f8fbff 100%) !important;
  box-shadow: 0 12px 32px rgba(24, 39, 75, 0.08);
}

.hero-card {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, #ffffff 100%) !important;
  color: #0f172a;
  border: 1px solid #e2e8f0;
}

.hero-layout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.eyebrow {
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  opacity: 0.8;
}

.hero-title {
  margin: 8px 0 6px;
  font-size: clamp(1.9rem, 2.3vw, 2.7rem);
  line-height: 1.15;
}

.hero-subtitle {
  margin: 0;
  max-width: 640px;
  opacity: 0.92;
}

.hero-stats {
  display: flex;
  gap: 14px;
  flex-wrap: wrap;
}

.hero-stat {
  min-width: 116px;
  padding: 16px 18px;
  border-radius: 18px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.hero-stat-label {
  display: block;
  font-size: 0.76rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #64748b;
}

.hero-stat-value {
  display: block;
  margin-top: 8px;
  font-size: 1.7rem;
  font-weight: 800;
  color: #0f172a;
}

.panel-tabs {
  border-radius: 18px;
  background: #ffffff;
  border: 1px solid rgba(23, 50, 77, 0.08);
  box-shadow: 0 10px 26px rgba(24, 39, 75, 0.06);
  padding: 8px;
}

.summary-card {
  min-height: 100%;
}

.summary-label {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #6d8498;
}

.summary-value {
  margin-top: 10px;
  font-size: 1.75rem;
  font-weight: 800;
  color: #17324d;
}

.panel-title {
  padding: 22px 24px !important;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.panel-heading {
  font-size: 1.05rem;
  font-weight: 800;
  color: #17324d;
}

.panel-caption {
  margin-top: 4px;
  color: #6d8498;
  font-size: 0.9rem;
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.search-field {
  min-width: 240px;
}

.mini-filter {
  min-width: 130px;
}

.primary-btn {
  min-height: 42px;
  border-radius: 12px;
  font-weight: 700;
  text-transform: none;
}

:deep(.data-table) {
  background: transparent !important;
}

:deep(.data-table thead th) {
  background: rgba(15, 76, 129, 0.06);
  color: #17324d;
  font-weight: 800 !important;
  border-bottom: 1px solid rgba(23, 50, 77, 0.08) !important;
}

:deep(.data-table tbody tr:hover) {
  background: rgba(31, 106, 165, 0.04);
}

.name-main,
.text-strong {
  font-weight: 700;
  color: #17324d;
}

.name-sub {
  margin-top: 4px;
  color: #6d8498;
  font-size: 0.9rem;
}

.chip-strong {
  font-weight: 700;
}

.row-actions {
  display: flex;
  align-items: center;
}

.dialog-title {
  padding: 22px 24px !important;
  font-size: 1.05rem;
  font-weight: 800;
  color: #17324d;
}

@media (max-width: 960px) {
  .search-field,
  .mini-filter {
    width: 100%;
  }

  .panel-actions {
    width: 100%;
  }
}
/* Keep existing styles and add virtual scroll styles */
.user-list-item {
  border-bottom: 1px solid #e2e8f0;
  min-height: 72px;
}
</style>

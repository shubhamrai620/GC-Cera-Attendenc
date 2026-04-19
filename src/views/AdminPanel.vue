<template>
  <div>
    <v-row>
      <v-col cols="12">
        <v-card class="pa-4" elevation="2">
          <v-card-title class="text-h4">
            Admin Panel
          </v-card-title>
          <v-card-subtitle>
            Manage users, locations, and view team attendance
          </v-card-subtitle>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-4">
      <v-col cols="12">
        <v-tabs v-model="activeTab" color="primary">
          <v-tab value="users">
            <v-icon class="mr-2">mdi-account-group</v-icon>
            Users
          </v-tab>
          <v-tab value="locations">
            <v-icon class="mr-2">mdi-map-marker</v-icon>
            Locations
          </v-tab>
          <v-tab value="team">
            <v-icon class="mr-2">mdi-calendar-account</v-icon>
            Team Attendance
          </v-tab>
        </v-tabs>
      </v-col>
    </v-row>

    <v-row class="mt-2">
      <v-col cols="12">
        <v-window v-model="activeTab">
          <v-window-item value="users">
            <v-card variant="outlined">
              <v-card-title class="d-flex align-center">
                <span>User Management</span>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="showUserDialog = true">
                  <v-icon class="mr-2">mdi-plus</v-icon>
                  Add User
                </v-btn>
              </v-card-title>
              <v-card-text>
                <v-data-table
                  :headers="userHeaders"
                  :items="users"
                  :loading="loadingUsers"
                >
                  <template v-slot:item.name="{ item }">
                    {{ item.name }}
                  </template>
                  <template v-slot:item.email="{ item }">
                    {{ item.email }}
                  </template>
                  <template v-slot:item.role="{ item }">
                    <v-chip size="small" :color="item.role === 'admin' ? 'purple' : 'blue'">
                      {{ item.role }}
                    </v-chip>
                  </template>
                  <template v-slot:item.actions="{ item }">
                    <v-btn icon size="small" @click="editUser(item)">
                      <v-icon>mdi-pencil</v-icon>
                    </v-btn>
                    <v-btn icon size="small" color="error" @click="deleteUser(item)">
                      <v-icon>mdi-delete</v-icon>
                    </v-btn>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-window-item>

          <v-window-item value="locations">
            <v-card variant="outlined">
              <v-card-title class="d-flex align-center">
                <span>Office Locations</span>
                <v-spacer></v-spacer>
                <v-btn color="primary" @click="showLocationDialog = true">
                  <v-icon class="mr-2">mdi-plus</v-icon>
                  Add Location
                </v-btn>
              </v-card-title>
              <v-card-text>
                <v-data-table
                  :headers="locationHeaders"
                  :items="locations"
                  :loading="loadingLocations"
                >
                  <template v-slot:item.name="{ item }">
                    {{ item.name }}
                  </template>
                  <template v-slot:item.address="{ item }">
                    {{ item.address }}
                  </template>
                  <template v-slot:item.radius="{ item }">
                    {{ item.radius }}m
                  </template>
                  <template v-slot:item.actions="{ item }">
                    <v-btn icon size="small" @click="editLocation(item)">
                      <v-icon>mdi-pencil</v-icon>
                    </v-btn>
                    <v-btn icon size="small" color="error" @click="deleteLocation(item)">
                      <v-icon>mdi-delete</v-icon>
                    </v-btn>
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-window-item>

          <v-window-item value="team">
            <v-card elevation="2">
              <v-card-title class="pa-4 font-weight-bold">Team Attendance</v-card-title>
              <v-divider></v-divider>
              <div class="d-flex align-center gap-3 pa-4">
                <v-select
                  v-model="teamYear"
                  :items="years"
                  label="Year"
                  variant="outlined"
                  density="compact"
                  hide-details
                  style="max-width: 120px"
                  @update:model-value="loadTeamAttendance"
                ></v-select>
                <v-select
                  v-model="teamMonth"
                  :items="months"
                  item-title="name"
                  item-value="value"
                  label="Month"
                  variant="outlined"
                  density="compact"
                  hide-details
                  style="max-width: 160px"
                  @update:model-value="loadTeamAttendance"
                ></v-select>
                <v-spacer></v-spacer>
                <v-btn
                  color="primary"
                  variant="tonal"
                  @click="loadTeamAttendance"
                  :loading="loadingTeam"
                  prepend-icon="mdi-refresh"
                >
                  Refresh
                </v-btn>
              </div>
              <v-card-text>
                <v-data-table
                  :headers="teamHeaders"
                  :items="teamAttendance"
                  :loading="loadingTeam"
                >
                  <template v-slot:item.name="{ item }">
                    {{ item.name }}
                  </template>
                  <template v-slot:item.present="{ item }">
                    <v-chip color="success" size="small">{{ item.present }}</v-chip>
                  </template>
                  <template v-slot:item.absent="{ item }">
                    <v-chip color="error" size="small">{{ item.absent }}</v-chip>
                  </template>
                  <template v-slot:item.workingHours="{ item }">
                    {{ item.workingHours }}h
                  </template>
                </v-data-table>
              </v-card-text>
            </v-card>
          </v-window-item>
        </v-window>
      </v-col>
    </v-row>

    <v-dialog v-model="showUserDialog" max-width="500">
      <v-card>
        <v-card-title>{{ editingUser ? 'Edit User' : 'Add User' }}</v-card-title>
        <v-card-text>
          <v-text-field v-model="userForm.name" label="Full Name" variant="outlined" class="mb-3" prepend-inner-icon="mdi-account"></v-text-field>
          <v-text-field v-model="userForm.email" label="Email Address" variant="outlined" class="mb-3" prepend-inner-icon="mdi-email" type="email"></v-text-field>
          <v-text-field v-model="userForm.password" label="Password" type="password" variant="outlined" class="mb-3" prepend-inner-icon="mdi-lock"></v-text-field>
          <v-select v-model="userForm.role" :items="['user', 'manager', 'admin']" label="Role" variant="outlined" prepend-inner-icon="mdi-shield-account"></v-select>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="showUserDialog = false">Cancel</v-btn>
          <v-btn color="primary" @click="saveUser">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog v-model="showLocationDialog" max-width="500">
      <v-card>
        <v-card-title>{{ editingLocation ? 'Edit Location' : 'Add Location' }}</v-card-title>
        <v-card-text>
          <v-text-field v-model="locationForm.name" label="Location Name" variant="outlined" class="mb-3" prepend-inner-icon="mdi-office-building"></v-text-field>
          <v-text-field v-model="locationForm.address" label="Address/Location" variant="outlined" class="mb-3" prepend-inner-icon="mdi-map-marker" disabled></v-text-field>
          <v-row dense class="mb-3">
            <v-col cols="6">
              <v-text-field v-model.number="locationForm.latitude" label="Latitude" type="number" variant="outlined" prepend-inner-icon="mdi-latitude" step="0.0001"></v-text-field>
            </v-col>
            <v-col cols="6">
              <v-text-field v-model.number="locationForm.longitude" label="Longitude" type="number" variant="outlined" prepend-inner-icon="mdi-longitude" step="0.0001"></v-text-field>
            </v-col>
          </v-row>
          <v-text-field v-model.number="locationForm.radius" label="Radius (meters)" type="number" variant="outlined" prepend-inner-icon="mdi-radius" class="mb-3"></v-text-field>
          <v-text-field v-model="locationForm.area" label="Area" variant="outlined" class="mb-3" prepend-inner-icon="mdi-tag"></v-text-field>
          <v-text-field v-model="locationForm.district" label="District" variant="outlined" prepend-inner-icon="mdi-tag"></v-text-field>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="showLocationDialog = false; resetLocationForm()">Cancel</v-btn>
          <v-btn color="primary" @click="saveLocation">Save</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color">
      {{ snackbar.text }}
    </v-snackbar>

    <v-dialog v-model="confirmDialog.show" max-width="380">
      <v-card rounded="lg">
        <v-card-title class="text-h6 pt-6 px-6">Confirm Delete</v-card-title>
        <v-card-text class="px-6">{{ confirmDialog.message }}</v-card-text>
        <v-card-actions class="px-6 pb-4">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="confirmDialog.show = false">Cancel</v-btn>
          <v-btn color="error" variant="flat" @click="confirmDialog.callback(); confirmDialog.show = false">Delete</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import api from '../../api-utils'

export default {
  name: 'AdminPanel',
  data() {
    const currentYear = new Date().getFullYear()
    const currentMonth = new Date().getMonth() + 1
    
    return {
      activeTab: 'users',
      loadingUsers: false,
      loadingLocations: false,
      loadingTeam: false,
      users: [],
      locations: [],
      teamAttendance: [],
      teamYear: currentYear,
      teamMonth: currentMonth,
      years: [currentYear - 1, currentYear, currentYear + 1],
      months: [
        { name: 'January', value: 1 },
        { name: 'February', value: 2 },
        { name: 'March', value: 3 },
        { name: 'April', value: 4 },
        { name: 'May', value: 5 },
        { name: 'June', value: 6 },
        { name: 'July', value: 7 },
        { name: 'August', value: 8 },
        { name: 'September', value: 9 },
        { name: 'October', value: 10 },
        { name: 'November', value: 11 },
        { name: 'December', value: 12 }
      ],
      userHeaders: [
        { title: 'Name', key: 'name' },
        { title: 'Email', key: 'email' },
        { title: 'Role', key: 'role' },
        { title: 'Actions', key: 'actions', sortable: false }
      ],
      locationHeaders: [
        { title: 'Name', key: 'name' },
        { title: 'Latitude', key: 'latitude' },
        { title: 'Longitude', key: 'longitude' },
        { title: 'Radius (m)', key: 'radius' },
        { title: 'Area', key: 'area' },
        { title: 'District', key: 'district' },
        { title: 'Actions', key: 'actions', sortable: false }
      ],
      teamHeaders: [
        { title: 'Employee', key: 'name' },
        { title: 'Present', key: 'present' },
        { title: 'Absent', key: 'absent' },
        { title: 'Working Hours', key: 'workingHours' }
      ],
      showUserDialog: false,
      showLocationDialog: false,
      editingUser: null,
      editingLocation: null,
      userForm: { name: '', email: '', password: '', role: 'user' },
      locationForm: { name: '', address: '', latitude: '', longitude: '', radius: 100, area: '', district: '' },
      snackbar: { show: false, text: '', color: 'success' },
      confirmDialog: { show: false, message: '', callback: null }
    }
  },
  mounted() {
    this.loadUsers()
    this.loadLocations()
    this.loadTeamAttendance()
  },
  methods: {
    async loadUsers() {
      this.loadingUsers = true
      try {
        const result = await api.users.getAll()
        this.users = result.users || []
      } catch (err) {
        this.showSnackbar(err.message, 'error')
      } finally {
        this.loadingUsers = false
      }
    },
    async loadLocations() {
      this.loadingLocations = true
      try {
        const result = await api.locations.getAll()
        console.log('📍 [LOAD LOCATIONS] Full result:', result)
        
        let locationsArray = []
        
        // Try different possible response structures
        if (Array.isArray(result)) {
          locationsArray = result
        } else if (Array.isArray(result.data)) {
          locationsArray = result.data
        } else if (Array.isArray(result.locations)) {
          locationsArray = result.locations
        }
        
        // Ensure it's an array
        if (!Array.isArray(locationsArray)) {
          locationsArray = []
        }
        
        // Map backend field names to frontend field names
        this.locations = locationsArray.map(loc => ({
          // Backend fields mapping
          id: loc.LocationID || loc.id || `loc_${Math.random()}`,
          name: loc.LocationName || loc.name || 'Unnamed Location',
          address: loc.Area || loc.District || loc.address || 'No address provided',
          latitude: loc.Latitude || loc.latitude || 0,
          longitude: loc.Longitude || loc.longitude || 0,
          radius: loc.Radius || loc.radius || 100,
          isActive: loc.IsActive !== undefined ? loc.IsActive : true,
          area: loc.Area || '',
          district: loc.District || '',
          createdBy: loc.CreatedBy || '',
          createdAt: loc.CreatedAt || '',
          // Keep all original properties for reference
          ...loc
        }))
        
        console.log('📍 [LOAD LOCATIONS] Processed locations:', this.locations)
        console.log('📍 [LOAD LOCATIONS] Count:', this.locations.length)
        if (this.locations.length > 0) {
          console.log('📍 [LOAD LOCATIONS] First location sample:', this.locations[0])
        }
      } catch (err) {
        console.error('❌ [LOAD LOCATIONS] Error:', err)
        this.showSnackbar('Failed to load locations: ' + err.message, 'error')
      } finally {
        this.loadingLocations = false
      }
    },
    async loadTeamAttendance() {
      this.loadingTeam = true
      try {
        const result = await api.attendance.getTeamAttendance(this.teamYear, this.teamMonth)
        this.teamAttendance = result.data || []
      } catch (err) {
        this.showSnackbar(err.message, 'error')
      } finally {
        this.loadingTeam = false
      }
    },
    editUser(user) {
      this.editingUser = user
      this.userForm = { ...user, password: '' }
      this.showUserDialog = true
    },
    async saveUser() {
      try {
        if (this.editingUser) {
          await api.users.update(this.editingUser.id, this.userForm)
          this.showSnackbar('User updated successfully', 'success')
        } else {
          await api.users.create(this.userForm)
          this.showSnackbar('User created successfully', 'success')
        }
        this.showUserDialog = false
        this.loadUsers()
      } catch (err) {
        this.showSnackbar(err.message, 'error')
      }
    },
    async deleteUser(user) {
      this.askConfirm(`Delete user "${user.name}"? This cannot be undone.`, () => this._doDeleteUser(user))
      return
    },
    async _doDeleteUser(user) {
      try {
        await api.users.delete(user.id)
        this.showSnackbar('User deleted successfully', 'success')
        this.loadUsers()
      } catch (err) {
        this.showSnackbar(err.message, 'error')
      }
    },
    editLocation(location) {
      this.editingLocation = location
      this.locationForm = { 
        name: location.name || location.LocationName || '',
        address: location.address || location.Area || location.District || '',
        latitude: location.latitude || location.Latitude || 0,
        longitude: location.longitude || location.Longitude || 0,
        radius: location.radius || location.Radius || 100,
        area: location.area || location.Area || '',
        district: location.district || location.District || ''
      }
      this.showLocationDialog = true
    },
    resetLocationForm() {
      this.editingLocation = null
      this.locationForm = { name: '', address: '', latitude: '', longitude: '', radius: 100, area: '', district: '' }
    },
    async saveLocation() {
      try {
        // Map frontend field names to backend field names
        const locationData = {
          locationName: this.locationForm.name,
          latitude: this.locationForm.latitude,
          longitude: this.locationForm.longitude,
          radius: this.locationForm.radius,
          area: this.locationForm.area || '',
          district: this.locationForm.district || ''
        }
        
        if (this.editingLocation) {
          await api.locations.update(this.editingLocation.id, locationData)
          this.showSnackbar('Location updated successfully', 'success')
        } else {
          await api.locations.add(locationData)
          this.showSnackbar('Location created successfully', 'success')
        }
        this.showLocationDialog = false
        this.resetLocationForm()
        this.loadLocations()
      } catch (err) {
        console.error('❌ [SAVE LOCATION] Error:', err)
        this.showSnackbar('Failed to save location: ' + err.message, 'error')
      }
    },
    async deleteLocation(location) {
      this.askConfirm(`Delete location "${location.name}"? This cannot be undone.`, () => this._doDeleteLocation(location))
      return
    },
    async _doDeleteLocation(location) {
      try {
        await api.locations.delete(location.id)
        this.showSnackbar('Location deleted successfully', 'success')
        this.loadLocations()
      } catch (err) {
        this.showSnackbar(err.message, 'error')
      }
    },
    askConfirm(message, callback) {
      this.confirmDialog = { show: true, message, callback }
    },
    showSnackbar(text, color) {
      this.snackbar = { show: true, text, color }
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
}

:deep(.v-card) {
  border-radius: 12px;
  transition: all 0.3s ease;
  border: none;
  background: var(--v-theme-surface);
}

:deep(.v-card:hover) {
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.1);
}

:deep(.v-tabs) {
  border-radius: 8px;
  margin-bottom: 8px;
}

:deep(.v-tab) {
  font-weight: 600;
  letter-spacing: 0.3px;
  transition: all 0.2s ease;
  text-transform: capitalize;
}

:deep(.v-tab:hover) {
  background-color: rgba(102, 126, 234, 0.08);
}

:deep(.v-tab--selected) {
  color: #667eea;
  font-weight: 700;
}

:deep(.v-card-title) {
  font-weight: 600;
  letter-spacing: 0.3px;
  padding-bottom: 16px;
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
}

:deep(.v-btn) {
  font-weight: 600;
  letter-spacing: 0.5px;
  transition: all 0.2s ease;
}

:deep(.v-btn:hover:not(:disabled)) {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.2);
}

:deep(.v-data-table) {
  border-radius: 12px;
  overflow: hidden;
}

:deep(.v-table__wrapper) {
  border-radius: 8px;
}

:deep(.v-data-table thead tr) {
  background: rgba(102, 126, 234, 0.08);
}

:deep(.v-data-table thead tr th) {
  font-weight: 700;
  color: #667eea;
  letter-spacing: 0.3px;
}

:deep(.v-data-table tbody tr) {
  transition: background-color 0.2s ease;
}

:deep(.v-data-table tbody tr:hover) {
  background-color: rgba(102, 126, 234, 0.05);
}

:deep(.v-chip) {
  font-weight: 600;
  border-radius: 6px;
}

:deep(.v-dialog) {
  border-radius: 12px;
}
</style>

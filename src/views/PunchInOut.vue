<template>
  <div class="punch-container">
    <!-- Header Section -->
    <v-card class="header-card mb-6" elevation="0">
      <v-card-text class="pa-8">
        <div class="d-flex align-center justify-space-between">
          <div>
            <h1 class="text-h4 font-weight-bold white-text mb-2">
              Welcome back, {{ currentUser?.name || 'User' }}! 👋
            </h1>
            <p class="text-subtitle-2 white-text" style="opacity: 0.9;">
              {{ todayDate }}
            </p>
          </div>
          <v-avatar color="white" size="72" class="header-avatar">
            <v-icon color="primary" size="36">mdi-account</v-icon>
          </v-avatar>
        </div>
      </v-card-text>
    </v-card>

    <v-row class="mb-6">
      <!-- Today's Status Card -->
      <v-col cols="12" md="6">
        <v-card class="status-card" elevation="0">
          <v-card-title class="status-title pa-6">
            <v-icon color="primary" class="mr-3" size="28">mdi-clock-outline</v-icon>
            <span>Today's Attendance Status</span>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pa-6">
            <div v-if="loading" class="text-center py-8">
              <v-progress-circular indeterminate color="primary" size="48"></v-progress-circular>
              <p class="mt-4 text-grey">Loading status...</p>
            </div>
            <div v-else-if="todayStatus">
              <div class="status-item mb-6">
                <div class="d-flex align-center mb-2">
                  <v-icon :color="todayStatus.hasPunchedIn ? 'success' : 'grey'" size="28" class="mr-3">
                    {{ todayStatus.hasPunchedIn ? 'mdi-check-circle' : 'mdi-circle-outline' }}
                  </v-icon>
                  <span class="font-weight-bold text-subtitle-1">Punch In</span>
                </div>
                <p class="text-grey ml-10">
                  {{ todayStatus.hasPunchedIn ? todayStatus.punchInTime : 'Not punched in yet' }}
                </p>
              </div>
              <v-divider class="my-4"></v-divider>
              <div class="status-item">
                <div class="d-flex align-center mb-2">
                  <v-icon :color="todayStatus.hasPunchedOut ? 'success' : 'grey'" size="28" class="mr-3">
                    {{ todayStatus.hasPunchedOut ? 'mdi-check-circle' : 'mdi-circle-outline' }}
                  </v-icon>
                  <span class="font-weight-bold text-subtitle-1">Punch Out</span>
                </div>
                <p class="text-grey ml-10">
                  {{ todayStatus.hasPunchedOut ? todayStatus.punchOutTime : 'Not punched out yet' }}
                </p>
              </div>
            </div>
            <div v-else class="text-center py-8">
              <v-icon size="64" color="grey-lighten-1" class="mb-4">mdi-calendar-blank</v-icon>
              <p class="text-grey">No attendance record for today</p>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <!-- Punch Action Card -->
      <v-col cols="12" md="6">
        <v-card class="punch-action-card" elevation="0">
          <v-card-title class="punch-title pa-6">
            <v-icon color="primary" class="mr-3" size="28">mdi-hand-back-right</v-icon>
            <span>Quick Punch</span>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pa-8 text-center">
            <!-- Clock Display -->
            <div class="punch-clock mb-8">{{ currentTime }}</div>
            
            <!-- Punch In Button -->
            <v-btn
              v-if="!todayStatus?.hasPunchedIn"
              color="success"
              size="x-large"
              :loading="punchingIn"
              :disabled="punchingIn"
              @click="handlePunchIn"
              rounded="xl"
              class="punch-btn mb-4"
            >
              <v-icon size="24" class="mr-3">mdi-login</v-icon>
              <span class="text-button">PUNCH IN</span>
            </v-btn>
            
            <!-- Punch Out Button -->
            <v-btn
              v-else-if="!todayStatus?.hasPunchedOut"
              color="error"
              size="x-large"
              :loading="punchingOut"
              :disabled="punchingOut"
              @click="handlePunchOut"
              rounded="xl"
              class="punch-btn mb-4"
            >
              <v-icon size="24" class="mr-3">mdi-logout</v-icon>
              <span class="text-button">PUNCH OUT</span>
            </v-btn>
            
            <!-- Completed Message -->
            <div v-else class="text-center completed-state">
              <v-icon size="80" color="success" class="mb-4">mdi-check-circle</v-icon>
              <h3 class="text-h6 font-weight-bold mt-2">Attendance Completed!</h3>
              <p class="text-grey mt-2">You've successfully completed your attendance for today.</p>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Recent Activity Card -->
    <v-row>
      <v-col cols="12">
        <v-card elevation="0" class="activity-card">
          <v-card-title class="activity-title pa-6">
            <v-icon color="primary" class="mr-3" size="28">mdi-history</v-icon>
            <span>Attendance History (Last 7 Days)</span>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pa-0">
            <div v-if="historyLoading" class="text-center py-8">
              <v-progress-circular indeterminate color="primary"></v-progress-circular>
            </div>
            <v-list v-else-if="history.length > 0" lines="two" bg-color="transparent">
              <v-list-item v-for="(item, index) in history" :key="index">
                <template v-slot:prepend>
                  <v-avatar :color="getStatusColor(item.Status)" size="40">
                    <v-icon color="white">{{ getStatusIcon(item.Status) }}</v-icon>
                  </v-avatar>
                </template>
                <v-list-item-title class="font-weight-bold mb-1">{{ item.Date }}</v-list-item-title>
                <v-list-item-subtitle>
                  <span v-if="item.PunchInTime" class="mr-3">
                    <v-icon size="small" color="success" class="mr-1">mdi-login</v-icon>
                    {{ item.PunchInTime }}
                  </span>
                  <span v-if="item.PunchOutTime">
                    <v-icon size="small" color="error" class="mr-1">mdi-logout</v-icon>
                    {{ item.PunchOutTime }}
                  </span>
                  <span v-if="!item.PunchInTime && !item.PunchOutTime" class="text-grey">
                    No punch records
                  </span>
                </v-list-item-subtitle>
                <template v-slot:append>
                  <v-chip :color="getStatusColor(item.Status)" size="small" variant="tonal">
                    {{ item.Status }}
                  </v-chip>
                </template>
              </v-list-item>
            </v-list>
            <div v-else class="text-center py-12">
              <v-icon size="48" color="grey-lighten-1" class="mb-4">mdi-calendar-blank</v-icon>
              <p class="text-grey">No historical data available</p>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-snackbar v-model="snackbar.show" :color="snackbar.color" timeout="4000">
      {{ snackbar.text }}
      <template v-slot:actions>
        <v-btn variant="text" @click="snackbar.show = false">Close</v-btn>
      </template>
    </v-snackbar>
  </div>
</template>

<script>
import api from '../../api-utils'

export default {
  name: 'PunchInOut',
  data() {
    return {
      loading: false,
      historyLoading: false,
      history: [],
      punchingIn: false,
      punchingOut: false,
      todayStatus: null,
      currentTime: '',
      clockInterval: null,
      snackbar: {
        show: false,
        text: '',
        color: 'success'
      }
    }
  },
  computed: {
    currentUser() {
      return api.auth.getCurrentUser()
    },
    todayDate() {
      return new Date().toLocaleDateString('en-IN', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
      })
    }
  },
  mounted() {
    this.loadTodayStatus()
    this.loadHistory()
    this.updateClock()
    this.clockInterval = setInterval(this.updateClock, 1000)
  },
  beforeUnmount() {
    if (this.clockInterval) clearInterval(this.clockInterval)
  },
  methods: {
    async loadHistory() {
      this.historyLoading = true
      try {
        const now = new Date()
        const result = await api.attendance.getMonthlyAttendance(now.getFullYear(), now.getMonth() + 1)
        const allData = result.data || []

        // Ensure we only include dates up to today, and take the latest 7 records.
        const todayStr = now.toISOString().split('T')[0];

        // Filter out future dates (lexicographical comparison works for YYYY-MM-DD strings)
        // Note: if the API format varies, we rely on standard parsable dates
        const pastData = allData.filter(d => {
          const entryDate = new Date(d.date);
          if (isNaN(entryDate.getTime())) return true; // if unparsable, include it to be safe
          return entryDate <= now;
        });

        // The API returns earliest to latest, so we slice the last 7 of pastData and reverse
        const recent = pastData.slice(-7).reverse()
        this.history = recent
      } catch (err) {
        console.error('❌ [LOAD HISTORY] Error:', err);
      } finally {
        this.historyLoading = false
      }
    },
    getStatusColor(status) {
      const colors = {
        'Present': 'success',
        'Absent': 'error',
        'Half Day': 'warning',
        'Holiday': 'info',
        'Leave': 'purple'
      }
      return colors[status] || 'grey'
    },
    getStatusIcon(status) {
      const icons = {
        'Present': 'mdi-check-circle',
        'Absent': 'mdi-close-circle',
        'Half Day': 'mdi-clock-half',
        'Holiday': 'mdi-star',
        'Leave': 'mdi-calendar-remove'
      }
      return icons[status] || 'mdi-help-circle'
    },
    async loadTodayStatus() {
      console.log('🔄 [LOAD TODAY STATUS] Starting to load today status...');
      this.loading = true
      try {
        const result = await api.attendance.getTodayStatus()
        console.log('📦 [LOAD TODAY STATUS] Raw result:', result);
        console.log('📦 [LOAD TODAY STATUS] result.data:', result.data);
        
        // The API returns { data: {...} } structure
        this.todayStatus = result.data || result
        console.log('✅ [LOAD TODAY STATUS] todayStatus updated:', this.todayStatus);
      } catch (err) {
        console.error('❌ [LOAD TODAY STATUS] Error:', err);
        this.showSnackbar(err.message, 'error')
      } finally {
        this.loading = false
      }
    },
    async handlePunchIn() {
      console.log('👆 [HANDLE PUNCH IN] Button clicked');
      this.punchingIn = true
      try {
        // Try to get location first
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              console.log('📍 [HANDLE PUNCH IN] Location obtained:', position.coords);
              try {
                const result = await api.attendance.punchIn()
                console.log('📦 [HANDLE PUNCH IN] Response received:', result);
                this.showSnackbar(result.message || 'Punched in successfully!', 'success')
                await this.loadTodayStatus()
              } catch (err) {
                console.error('❌ [HANDLE PUNCH IN] Error during punch in:', err);
                this.showSnackbar(err.message || 'Punch in failed', 'error')
              } finally {
                this.punchingIn = false
              }
            },
            (error) => {
              // Even if location fails, allow punch in with mocked location
              console.warn('⚠️ [HANDLE PUNCH IN] Location error, proceeding anyway:', error)
              this.proceedWithPunchIn()
            },
            { enableHighAccuracy: false, timeout: 5000 }
          )
        } else {
          console.warn('⚠️ [HANDLE PUNCH IN] Geolocation not available, proceeding anyway');
          this.proceedWithPunchIn()
        }
      } catch (err) {
        console.error('❌ [HANDLE PUNCH IN] Unexpected error:', err);
        this.showSnackbar(err.message || 'Punch in failed', 'error')
        this.punchingIn = false
      }
    },
    async proceedWithPunchIn() {
      console.log('⏩ [PROCEED PUNCH IN] Proceeding with punch in');
      try {
        const result = await api.attendance.punchIn()
        console.log('📦 [PROCEED PUNCH IN] Response:', result);
        this.showSnackbar(result.message || 'Punched in successfully!', 'success')
        await this.loadTodayStatus()
      } catch (err) {
        console.error('❌ [PROCEED PUNCH IN] Error:', err);
        this.showSnackbar(err.message || 'Punch in failed', 'error')
      } finally {
        this.punchingIn = false
      }
    },
    async handlePunchOut() {
      console.log('👆 [HANDLE PUNCH OUT] Button clicked');
      this.punchingOut = true
      try {
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              console.log('📍 [HANDLE PUNCH OUT] Location obtained:', position.coords);
              try {
                const result = await api.attendance.punchOut()
                console.log('📦 [HANDLE PUNCH OUT] Response received:', result);
                this.showSnackbar(result.message || 'Punched out successfully!', 'success')
                await this.loadTodayStatus()
              } catch (err) {
                console.error('❌ [HANDLE PUNCH OUT] Error during punch out:', err);
                this.showSnackbar(err.message || 'Punch out failed', 'error')
              } finally {
                this.punchingOut = false
              }
            },
            (error) => {
              console.warn('⚠️ [HANDLE PUNCH OUT] Location error, proceeding anyway:', error)
              this.proceedWithPunchOut()
            },
            { enableHighAccuracy: false, timeout: 5000 }
          )
        } else {
          console.warn('⚠️ [HANDLE PUNCH OUT] Geolocation not available, proceeding anyway');
          this.proceedWithPunchOut()
        }
      } catch (err) {
        console.error('❌ [HANDLE PUNCH OUT] Unexpected error:', err);
        this.showSnackbar(err.message || 'Punch out failed', 'error')
        this.punchingOut = false
      }
    },
    async proceedWithPunchOut() {
      console.log('⏩ [PROCEED PUNCH OUT] Proceeding with punch out');
      try {
        const result = await api.attendance.punchOut()
        console.log('📦 [PROCEED PUNCH OUT] Response:', result);
        this.showSnackbar(result.message || 'Punched out successfully!', 'success')
        await this.loadTodayStatus()
      } catch (err) {
        console.error('❌ [PROCEED PUNCH OUT] Error:', err);
        this.showSnackbar(err.message || 'Punch out failed', 'error')
      } finally {
        this.punchingOut = false
      }
    },
    updateClock() {
      this.currentTime = new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit', minute: '2-digit', second: '2-digit'
      })
    },
    showSnackbar(text, color) {
      this.snackbar = { show: true, text, color }
    }
  }
}
</script>

<style scoped>
.punch-container {
  padding: 0;
}

.header-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important;
  border-radius: 16px !important;
  box-shadow: 0 10px 40px rgba(102, 126, 234, 0.2);
}

.white-text {
  color: white !important;
}

.header-avatar {
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
}

.status-card,
.punch-action-card,
.activity-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 249, 250, 0.98) 100%) !important;
  border: none;
  border-radius: 14px !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.status-card:hover,
.punch-action-card:hover,
.activity-card:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
}

.status-title,
.punch-title,
.activity-title {
  font-weight: 700 !important;
  letter-spacing: 0.4px;
  color: #2c3e50;
  font-size: 1.1rem;
}

.status-item {
  transition: all 0.2s ease;
}

.status-item:hover {
  transform: translateX(4px);
}

.punch-clock {
  font-size: 56px;
  font-weight: 800;
  font-variant-numeric: tabular-nums;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  letter-spacing: 3px;
  font-family: 'Courier New', monospace;
  margin: 24px 0;
}

.punch-btn {
  width: 100%;
  height: 64px;
  font-size: 1.1rem;
  font-weight: 700 !important;
  letter-spacing: 0.5px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  text-transform: uppercase;
  border-radius: 12px;
}

.punch-btn:hover:not(:disabled) {
  transform: translateY(-4px);
  box-shadow: 0 16px 32px rgba(0, 0, 0, 0.2);
}

.completed-state {
  animation: slideIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

:deep(.v-card) {
  border-radius: 14px;
  transition: all 0.3s ease;
}

:deep(.v-divider) {
  opacity: 0.3;
}

:deep(.v-list-item) {
  border-radius: 8px;
  transition: all 0.2s ease;
}

:deep(.v-list-item:hover) {
  background-color: rgba(102, 126, 234, 0.08);
}

.text-grey {
  color: #888 !important;
}

.text-button {
  font-weight: 700;
  letter-spacing: 0.5px;
}

:deep(.v-progress-circular) {
  color: #667eea !important;
}

/* Dark mode support */
:deep(.v-theme--dark .status-card),
:deep(.v-theme--dark .punch-action-card),
:deep(.v-theme--dark .activity-card) {
  background: linear-gradient(135deg, rgba(45, 45, 68, 0.95) 0%, rgba(56, 56, 84, 0.95) 100%) !important;
}

:deep(.v-theme--dark .status-card:hover),
:deep(.v-theme--dark .punch-action-card:hover),
:deep(.v-theme--dark .activity-card:hover) {
  box-shadow: 0 12px 32px rgba(102, 126, 234, 0.2);
}

:deep(.v-theme--dark .status-title),
:deep(.v-theme--dark .punch-title),
:deep(.v-theme--dark .activity-title) {
  color: #e0e0e0;
}

:deep(.v-theme--dark .text-grey) {
  color: #999 !important;
}
</style>

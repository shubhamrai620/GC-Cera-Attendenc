<template>
  <div class="dashboard-container">
    <!-- Header Section -->
    <v-row class="mb-6">
      <v-col cols="12">
        <div class="d-flex align-center justify-space-between mb-2">
          <h1 class="text-h4 font-weight-700">Welcome back, {{ currentUser?.name }}! 👋</h1>
          <v-chip color="primary" variant="flat" label>Today</v-chip>
        </div>
        <p class="text-subtitle-1 text-grey">Get an overview of your attendance and analytics</p>
      </v-col>
    </v-row>

    <!-- KPI Cards Row -->
    <v-row class="mb-6">
      <v-col cols="12" sm="6" md="3">
        <v-card class="stat-card stat-card-1" elevation="0">
          <v-card-text class="pa-6">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-bold text-grey text-uppercase tracking-wide">Present Days</div>
                <div class="text-h4 font-weight-bold mt-2">24</div>
                <div class="text-caption text-grey mt-1">out of 26 days</div>
              </div>
              <v-avatar color="primary" size="56" rounded="lg">
                <v-icon color="white" size="28">mdi-calendar-check</v-icon>
              </v-avatar>
            </div>
            <v-divider class="my-4"></v-divider>
            <div class="d-flex gap-2">
              <v-icon size="16" color="success">mdi-trending-up</v-icon>
              <span class="text-caption text-success font-weight-bold">+8% from last month</span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      
      <v-col cols="12" sm="6" md="3">
        <v-card class="stat-card stat-card-2" elevation="0">
          <v-card-text class="pa-6">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-bold text-grey text-uppercase tracking-wide">Avg Working Hours</div>
                <div class="text-h4 font-weight-bold mt-2">8.5h</div>
                <div class="text-caption text-grey mt-1">per day</div>
              </div>
              <v-avatar color="info" size="56" rounded="lg">
                <v-icon color="white" size="28">mdi-clock-outline</v-icon>
              </v-avatar>
            </div>
            <v-divider class="my-4"></v-divider>
            <div class="d-flex gap-2">
              <v-icon size="16" color="success">mdi-check-circle-outline</v-icon>
              <span class="text-caption text-success font-weight-bold">On schedule</span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      
      <v-col cols="12" sm="6" md="3">
        <v-card class="stat-card stat-card-3" elevation="0">
          <v-card-text class="pa-6">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-bold text-grey text-uppercase tracking-wide">Overtime</div>
                <div class="text-h4 font-weight-bold mt-2">12h</div>
                <div class="text-caption text-grey mt-1">this month</div>
              </div>
              <v-avatar color="warning" size="56" rounded="lg">
                <v-icon color="white" size="28">mdi-hourglass-end</v-icon>
              </v-avatar>
            </div>
            <v-divider class="my-4"></v-divider>
            <div class="d-flex gap-2">
              <v-icon size="16" color="warning">mdi-alert-circle-outline</v-icon>
              <span class="text-caption text-warning font-weight-bold">Notify admin</span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      
      <v-col cols="12" sm="6" md="3">
        <v-card class="stat-card stat-card-4" elevation="0">
          <v-card-text class="pa-6">
            <div class="d-flex align-center justify-space-between">
              <div>
                <div class="text-caption font-weight-bold text-grey text-uppercase tracking-wide">Leave Balance</div>
                <div class="text-h4 font-weight-bold mt-2">5</div>
                <div class="text-caption text-grey mt-1">days remaining</div>
              </div>
              <v-avatar color="error" size="56" rounded="lg">
                <v-icon color="white" size="28">mdi-briefcase-outline</v-icon>
              </v-avatar>
            </div>
            <v-divider class="my-4"></v-divider>
            <div class="d-flex gap-2">
              <v-icon size="16" color="error">mdi-exclamation-circle-outline</v-icon>
              <span class="text-caption text-error font-weight-bold">Low balance</span>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Charts and Activities Row -->
    <v-row>
      <v-col cols="12" lg="8">
        <v-card class="h-100" elevation="0">
          <v-card-title class="text-h6 font-weight-bold px-6 pt-6">Attendance Trend</v-card-title>
          <v-card-text class="pa-6">
            <div style="height: 300px; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, rgba(102, 126, 234, 0.05) 0%, rgba(118, 75, 162, 0.05) 100%); border-radius: 8px;">
              <div class="text-center">
                <v-icon size="48" color="grey-lighten-1" class="mb-2">mdi-chart-line</v-icon>
                <p class="text-grey">Chart visualization will be displayed here</p>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
      
      <v-col cols="12" lg="4">
        <v-card class="h-100" elevation="0">
          <v-card-title class="text-h6 font-weight-bold px-6 pt-6">Recent Activity</v-card-title>
          <v-card-text class="pa-0">
            <v-list class="py-0">
              <v-list-item class="px-6 py-3" v-for="(activity, i) in recentActivities" :key="i" :class="i !== recentActivities.length - 1 ? 'border-bottom' : ''">
                <template v-slot:prepend>
                  <v-avatar :color="activity.color" size="40" rounded>
                    <v-icon>{{ activity.icon }}</v-icon>
                  </v-avatar>
                </template>
                <v-list-item-title class="font-weight-bold text-sm">{{ activity.title }}</v-list-item-title>
                <v-list-item-subtitle class="text-xs">{{ activity.time }}</v-list-item-subtitle>
              </v-list-item>
            </v-list>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
  </div>
</template>

<script>
import api from '../../api-utils'
import { mapActions } from 'vuex'

export default {
  name: 'Dashboard',
  computed: {
    currentUser() {
      return api.auth.getCurrentUser()
    }
  },
  data() {
    return {
      recentActivities: [
        {
          title: 'Punch In Successfully',
          time: '09:00 AM',
          icon: 'mdi-login',
          color: 'success'
        },
        {
          title: 'Attendance Updated',
          time: '2 hours ago',
          icon: 'mdi-check-circle',
          color: 'primary'
        },
        {
          title: 'Leave Approved',
          time: 'Yesterday',
          icon: 'mdi-briefcase-check',
          color: 'warning'
        },
        {
          title: 'Report Generated',
          time: '2 days ago',
          icon: 'mdi-file-chart',
          color: 'info'
        }
      ]
    }
  },
  methods: {
    ...mapActions('app', ['showSnackbar'])
  }
}
</script>

<style scoped>
.dashboard-container {
  padding: 0;
}

.stat-card {
  border-radius: 14px !important;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 249, 250, 0.95) 100%) !important;
  border: 1px solid rgba(0, 0, 0, 0.05);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s ease;
}

.stat-card:hover::before {
  transform: scaleX(1);
}

.stat-card:hover {
  transform: translateY(-6px);
  box-shadow: 0 20px 40px rgba(102, 126, 234, 0.15);
  border-color: rgba(102, 126, 234, 0.2);
}

.stat-card-1 {
  border-left: 4px solid #667eea;
}

.stat-card-2 {
  border-left: 4px solid #3498db;
}

.stat-card-3 {
  border-left: 4px solid #f39c12;
}

.stat-card-4 {
  border-left: 4px solid #e74c3c;
}

:deep(.v-card) {
  border-radius: 12px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: none;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 249, 250, 0.98) 100%);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

:deep(.v-card:hover) {
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
  transform: translateY(-4px);
}

:deep(.v-card-title) {
  font-weight: 700;
  letter-spacing: 0.4px;
  color: #2c3e50;
}

:deep(.v-card-subtitle) {
  color: #999;
  font-size: 13px;
}

:deep(.v-list-item) {
  border-radius: 8px;
  transition: all 0.2s ease;
}

:deep(.v-list-item:hover) {
  background-color: rgba(102, 126, 234, 0.08);
}

:deep(.v-avatar) {
  font-weight: 600;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

:deep(.border-bottom) {
  border-bottom: 1px solid rgba(0, 0, 0, 0.06);
}

:deep(.tracking-wide) {
  letter-spacing: 0.5px;
}

.text-grey {
  color: #888 !important;
}

.h-100 {
  height: 100% !important;
}

:deep(.v-chip) {
  font-weight: 600;
  letter-spacing: 0.3px;
}

/* Dark mode support */
:deep(.v-theme--dark .v-card) {
  background: linear-gradient(135deg, rgba(45, 45, 68, 0.98) 0%, rgba(56, 56, 84, 0.98) 100%);
}

:deep(.v-theme--dark .v-card:hover) {
  box-shadow: 0 20px 40px rgba(102, 126, 234, 0.2);
}

:deep(.v-theme--dark .stat-card) {
  background: linear-gradient(135deg, rgba(45, 45, 68, 0.95) 0%, rgba(56, 56, 84, 0.95) 100%) !important;
  border-color: rgba(102, 126, 234, 0.2);
}
</style>

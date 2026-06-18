<template>
  <div class="attendance-container">
    <!-- Header Section -->
    <v-row class="mb-6">
      <v-col cols="12">
        <div class="d-flex align-center justify-space-between mb-2">
          <h1 class="text-h4 font-weight-700">Monthly Attendance Report</h1>
          <v-chip color="primary" variant="flat" label size="small">Records</v-chip>
        </div>
        <p class="text-subtitle-1 text-grey">Track and manage your monthly attendance records</p>
      </v-col>
    </v-row>

    <!-- Filters and Actions -->
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card class="filter-card" elevation="0">
          <v-card-text class="pa-6">
            <div class="d-flex align-center gap-4 flex-wrap">
              <v-select
                v-model="selectedYear"
                :items="years"
                label="Year"
                variant="outlined"
                density="compact"
                style="max-width: 140px"
                @update:model-value="loadAttendance"
              ></v-select>
              <v-select
                v-model="selectedMonth"
                :items="months"
                item-title="name"
                item-value="value"
                label="Month"
                variant="outlined"
                density="compact"
                style="max-width: 160px"
                @update:model-value="loadAttendance"
              ></v-select>
              <v-spacer></v-spacer>
              <v-btn
                color="primary"
                variant="flat"
                @click="loadAttendance"
                :loading="loading"
                rounded
              >
                <v-icon class="mr-2" size="20">mdi-refresh</v-icon>
                <span class="font-weight-bold">Refresh</span>
              </v-btn>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Attendance Table Card -->
    <v-row>
      <v-col cols="12">
        <v-card class="data-card" elevation="0">
          <v-card-title class="data-title pa-6">
            <v-icon color="primary" class="mr-3" size="28">mdi-calendar</v-icon>
            <span>Attendance Records</span>
          </v-card-title>
          <v-divider></v-divider>

          <v-card-text class="pa-0">
            <div v-if="loading" class="text-center py-12">
              <v-progress-circular indeterminate color="primary" size="48"></v-progress-circular>
              <p class="mt-4 text-grey">Loading attendance data...</p>
            </div>

            <v-data-table
              v-else-if="attendanceData.length"
              :headers="headers"
              :items="attendanceData"
              :items-per-page="31"
              class="attendance-table"
            >
              <template v-slot:item.Date="{ item }">
                <span class="font-weight-bold">{{ item.Date }}</span>
              </template>
              <template v-slot:item.PunchInTime="{ item }">
                <v-chip
                  :color="item.PunchInTime ? 'success' : 'error'"
                  size="small"
                  variant="tonal"
                  class="font-weight-bold"
                >
                  {{ item.PunchInTime || 'Absent' }}
                </v-chip>
              </template>
              <template v-slot:item.PunchOutTime="{ item }">
                <v-chip
                  :color="item.PunchOutTime ? 'success' : 'grey'"
                  size="small"
                  variant="tonal"
                  class="font-weight-bold"
                >
                  {{ item.PunchOutTime || '—' }}
                </v-chip>
              </template>
              <template v-slot:item.WorkHours="{ item }">
                <span class="font-weight-bold">{{ item.WorkHours || '—' }}</span>
              </template>
              <template v-slot:item.Status="{ item }">
                <v-chip
                  :color="getStatusColor(item.Status)"
                  size="small"
                  dark
                  class="font-weight-bold"
                >
                  {{ item.Status }}
                </v-chip>
              </template>
            </v-data-table>

            <div v-else class="text-center py-12">
              <v-icon size="72" color="grey-lighten-1" class="mb-4">mdi-calendar-blank</v-icon>
              <p class="text-h6 text-grey mb-2">No attendance records found</p>
              <p class="text-caption text-grey">Try selecting a different month or year</p>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Summary Stats (Optional) -->
    <v-row class="mt-6">
      <v-col cols="12" sm="6" md="3">
        <v-card class="stat-card-small" elevation="0">
          <v-card-text class="pa-6 text-center">
            <div class="text-h6 font-weight-bold text-success mb-2">Present Days</div>
            <div class="text-h4 font-weight-bold">{{ presentDays }}</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="stat-card-small" elevation="0">
          <v-card-text class="pa-6 text-center">
            <div class="text-h6 font-weight-bold text-error mb-2">Absent Days</div>
            <div class="text-h4 font-weight-bold">{{ absentDays }}</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="stat-card-small" elevation="0">
          <v-card-text class="pa-6 text-center">
            <div class="text-h6 font-weight-bold text-warning mb-2">Half Days</div>
            <div class="text-h4 font-weight-bold">{{ halfDays }}</div>
          </v-card-text>
        </v-card>
      </v-col>
      <v-col cols="12" sm="6" md="3">
        <v-card class="stat-card-small" elevation="0">
          <v-card-text class="pa-6 text-center">
            <div class="text-h6 font-weight-bold text-info mb-2">Total Hours</div>
            <div class="text-h4 font-weight-bold">{{ totalHours }}</div>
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
  name: 'MonthlyAttendance',
  computed: {
    presentDays() {
      return this.attendanceData.filter(item => item.Status === 'Present').length
    },
    absentDays() {
      return this.attendanceData.filter(item => item.Status === 'Absent').length
    },
    halfDays() {
      return this.attendanceData.filter(item => item.Status === 'Half Day').length
    },
    totalHours() {
      let total = 0;
      this.attendanceData.forEach(item => {
        if (item.WorkHours && item.WorkHours !== '—') {
          const match = item.WorkHours.match(/(\d+)h/i);
          if (match) {
            total += parseInt(match[1], 10);
          } else {
             const num = parseFloat(item.WorkHours);
             if (!isNaN(num)) total += Math.floor(num);
          }
        }
      });
      return total + 'h';
    }
  },
  data() {
    const currentYear = new Date().getFullYear()
    const currentMonth = new Date().getMonth() + 1
    
    return {
      loading: false,
      attendanceData: [],
      selectedYear: currentYear,
      selectedMonth: currentMonth,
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
      headers: [
        { title: 'Date', key: 'Date' },
        { title: 'Punch In', key: 'PunchInTime' },
        { title: 'Punch Out', key: 'PunchOutTime' },
        { title: 'Working Hours', key: 'WorkHours' },
        { title: 'Status', key: 'Status' }
      ],
      snackbar: {
        show: false,
        text: '',
        color: 'success'
      }
    }
  },
  mounted() {
    this.loadAttendance()
  },
  methods: {
    async loadAttendance() {
      console.log('🔄 [LOAD ATTENDANCE] Starting to load attendance data');
      console.log('📅 [LOAD ATTENDANCE] Parameters - Year:', this.selectedYear, 'Month:', this.selectedMonth);
      this.loading = true
      try {
        const result = await api.attendance.getMonthlyAttendance(
          this.selectedYear,
          this.selectedMonth
        )
        console.log('📦 [LOAD ATTENDANCE] Raw result:', result);
        console.log('📦 [LOAD ATTENDANCE] result.data:', result.data);
        console.log('📦 [LOAD ATTENDANCE] Array?:', Array.isArray(result.data), 'Length:', result.data?.length);
        
        this.attendanceData = result.data || []
        console.log('✅ [LOAD ATTENDANCE] attendanceData updated. Final count:', this.attendanceData.length);
        console.log('📊 [LOAD ATTENDANCE] Data sample:', this.attendanceData.slice(0, 2));
      } catch (err) {
        console.error('❌ [LOAD ATTENDANCE] Error:', err);
        this.showSnackbar(err.message, 'error')
      } finally {
        this.loading = false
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
    showSnackbar(text, color) {
      this.snackbar = { show: true, text, color }
    }
  }
}
</script>

<style scoped>
.attendance-container {
  padding: 0;
}

.filter-card,
.data-card {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(248, 249, 250, 0.98) 100%) !important;
  border: none;
  border-radius: 14px !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.filter-card:hover,
.data-card:hover {
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
  transform: translateY(-2px);
}

.data-title {
  font-weight: 700 !important;
  letter-spacing: 0.4px;
  color: #2c3e50;
  font-size: 1.1rem;
}

:deep(.attendance-table) {
  background: transparent !important;
  border-radius: 0;
}

:deep(.attendance-table thead) {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.08) 0%, rgba(118, 75, 162, 0.08) 100%);
}

:deep(.attendance-table thead th) {
  font-weight: 700 !important;
  letter-spacing: 0.3px;
  color: #2c3e50;
  border: none;
  padding: 16px 8px;
}

:deep(.attendance-table tbody tr) {
  transition: all 0.2s ease;
  border-bottom: 1px solid rgba(0, 0, 0, 0.05);
}

:deep(.attendance-table tbody tr:hover) {
  background: linear-gradient(90deg, rgba(102, 126, 234, 0.04) 0%, rgba(118, 75, 162, 0.04) 100%);
  transform: scale(1.001);
}

:deep(.attendance-table tbody td) {
  padding: 14px 8px;
  border: none;
}

.text-h4 {
  color: #2c3e50;
}

.text-grey {
  color: #888 !important;
}

.stat-card-small {
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 249, 250, 0.95) 100%) !important;
  border: none;
  border-radius: 12px !important;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  transition: all 0.3s ease;
  border-left: 4px solid #667eea;
}

.stat-card-small:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 24px rgba(0, 0, 0, 0.1);
}

:deep(.gap-4) {
  gap: 1rem;
}

:deep(.v-select) {
  border-radius: 8px;
}

:deep(.v-chip) {
  font-weight: 600;
  letter-spacing: 0.3px;
}

:deep(.v-btn) {
  letter-spacing: 0.4px;
  transition: all 0.3s ease;
}

:deep(.v-btn:hover:not(:disabled)) {
  transform: translateY(-2px);
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.2);
}

:deep(.v-divider) {
  opacity: 0.3;
}

/* Dark mode support */
:deep(.v-theme--dark .filter-card),
:deep(.v-theme--dark .data-card) {
  background: linear-gradient(135deg, rgba(45, 45, 68, 0.95) 0%, rgba(56, 56, 84, 0.95) 100%) !important;
}

:deep(.v-theme--dark .data-title) {
  color: #e0e0e0;
}

:deep(.v-theme--dark .attendance-table thead) {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.15) 0%, rgba(118, 75, 162, 0.15) 100%);
}

:deep(.v-theme--dark .attendance-table thead th) {
  color: #e0e0e0;
}

:deep(.v-theme--dark .stat-card-small) {
  background: linear-gradient(135deg, rgba(45, 45, 68, 0.95) 0%, rgba(56, 56, 84, 0.95) 100%) !important;
}
</style>

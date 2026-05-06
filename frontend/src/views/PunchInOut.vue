<template>
  <div class="punch-page">
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card class="hero-card" elevation="0">
          <v-card-text class="pa-6 pa-md-8">
            <div class="hero-layout">
              <div>
                <div class="eyebrow">Daily Attendance</div>
                <h1 class="hero-title">Welcome, {{ currentUser?.name || 'User' }}</h1>
                <p class="hero-subtitle">{{ todayDate }}</p>
              </div>

              <div class="hero-clock-wrap">
                <div class="hero-clock-label">Current Time</div>
                <div class="hero-clock">{{ displayClock }}</div>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mb-6">
      <v-col cols="12" md="5">
        <v-card class="panel-card" elevation="0">
          <v-card-title class="section-title">
            <v-icon color="primary" class="mr-3">mdi-clock-check-outline</v-icon>
            Today's Status
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text class="pa-6">
            <div v-if="loading" class="state-block">
              <v-progress-circular indeterminate color="primary" size="42"></v-progress-circular>
              <div class="state-text">Loading attendance status...</div>
            </div>

            <div v-else class="status-list">
              <div class="status-row">
                <div class="status-icon success">
                  <v-icon>{{ todayStatus?.hasPunchedIn ? 'mdi-check' : 'mdi-login' }}</v-icon>
                </div>
                <div>
                  <div class="status-label">Punch In</div>
                  <div class="status-value">
                    {{ todayStatus?.hasPunchedIn ? formatDisplayTime(todayStatus.punchInTime) : 'Not marked yet' }}
                  </div>
                </div>
              </div>

              <div class="status-row">
                <div class="status-icon danger">
                  <v-icon>{{ todayStatus?.hasPunchedOut ? 'mdi-check' : 'mdi-logout' }}</v-icon>
                </div>
                <div>
                  <div class="status-label">Punch Out</div>
                  <div class="status-value">
                    {{ todayStatus?.hasPunchedOut ? formatDisplayTime(todayStatus.punchOutTime) : 'Pending' }}
                  </div>
                </div>
              </div>

              <div class="status-row">
                <div class="status-icon neutral">
                  <v-icon>mdi-timer-outline</v-icon>
                </div>
                <div>
                  <div class="status-label">Working Hours</div>
                  <div class="status-value">{{ formatHours(todayStatus?.workHours) }}</div>
                </div>
              </div>

              <div class="status-row">
                <div class="status-icon info">
                  <v-icon>mdi-badge-account-outline</v-icon>
                </div>
                <div>
                  <div class="status-label">Status</div>
                  <div class="status-value">
                    <v-chip :color="getStatusColor(todayStatus?.status)" size="small" variant="tonal">
                      {{ todayStatus?.status || 'Not Marked' }}
                    </v-chip>
                  </div>
                </div>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" md="7">
        <v-card class="panel-card action-card" elevation="0">
          <v-card-title class="section-title">
            <v-icon color="primary" class="mr-3">mdi-hand-back-right-outline</v-icon>
            Attendance Action
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text class="pa-6 pa-md-8">
            <div class="action-panel">
              <template v-if="!todayStatus?.hasPunchedIn">
                <div class="action-copy">
                  <div class="action-heading">Start your workday</div>
                  <p class="action-text">Capture your selfie and current location to complete punch in.</p>
                </div>

                <v-btn
                  color="success"
                  size="x-large"
                  class="action-button"
                  :loading="punchingIn"
                  :disabled="punchingIn || punchingOut"
                  @click="handlePunchIn"
                >
                  <v-icon start>mdi-login</v-icon>
                  Punch In
                </v-btn>
              </template>

              <template v-else-if="!todayStatus?.hasPunchedOut">
                <div class="action-copy">
                  <div class="action-heading">Close your attendance</div>
                  <p class="action-text">Capture your selfie and current location to complete punch out.</p>
                </div>

                <v-btn
                  color="error"
                  size="x-large"
                  class="action-button"
                  :loading="punchingOut"
                  :disabled="punchingIn || punchingOut"
                  @click="handlePunchOut"
                >
                  <v-icon start>mdi-logout</v-icon>
                  Punch Out
                </v-btn>
              </template>

              <template v-else>
                <div class="completed-card">
                  <div class="completed-icon">
                    <v-icon size="36">mdi-check</v-icon>
                  </div>
                  <div class="action-heading">Attendance completed</div>
                  <p class="action-text">Your punch in and punch out have been recorded for today.</p>
                </div>
              </template>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12" sm="6" md="3">
        <v-card class="metric-card" elevation="0">
          <v-card-text class="pa-5">
            <div class="metric-label">Punch In</div>
            <div class="metric-value">{{ formatDisplayTime(todayStatus?.punchInTime) }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="metric-card" elevation="0">
          <v-card-text class="pa-5">
            <div class="metric-label">Punch Out</div>
            <div class="metric-value">{{ formatDisplayTime(todayStatus?.punchOutTime) }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="metric-card" elevation="0">
          <v-card-text class="pa-5">
            <div class="metric-label">Work Hours</div>
            <div class="metric-value">{{ formatHours(todayStatus?.workHours) }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="metric-card" elevation="0">
          <v-card-text class="pa-5">
            <div class="metric-label">Attendance Status</div>
            <div class="metric-value small">
              {{ todayStatus?.status || 'Pending' }}
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mt-1 mb-6">
      <v-col cols="12">
        <v-card class="panel-card" elevation="0">
          <v-card-title class="section-title section-title-wrap">
            <div>
              <div class="section-heading">Monthly Attendance</div>
              <div class="section-caption">{{ selectedMonthName }} {{ selectedYear }}</div>
            </div>

            <div class="report-actions">
              <v-select
                v-model="selectedYear"
                :items="years"
                label="Year"
                variant="outlined"
                density="compact"
                hide-details
                class="report-filter"
                @update:model-value="loadMonthlyAttendance"
              ></v-select>

              <v-select
                v-model="selectedMonth"
                :items="months"
                item-title="name"
                item-value="value"
                label="Month"
                variant="outlined"
                density="compact"
                hide-details
                class="report-filter"
                @update:model-value="loadMonthlyAttendance"
              ></v-select>

              <v-btn variant="outlined" class="secondary-button" :loading="reportLoading" @click="loadMonthlyAttendance">
                <v-icon start>mdi-refresh</v-icon>
                Refresh
              </v-btn>

              <v-btn
                v-if="isAdmin"
                color="primary"
                class="primary-button"
                :loading="exporting"
                @click="downloadReport"
              >
                <v-icon start>mdi-download</v-icon>
                Download
              </v-btn>
            </div>
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text class="pa-0">
            <v-row class="summary-grid ma-0 pa-4">
              <v-col cols="6" md="3">
                <div class="summary-box">
                  <div class="summary-label">Present</div>
                  <div class="summary-value">{{ monthlySummary.present }}</div>
                </div>
              </v-col>

              <v-col cols="6" md="3">
                <div class="summary-box">
                  <div class="summary-label">Half Day</div>
                  <div class="summary-value">{{ monthlySummary.halfDay }}</div>
                </div>
              </v-col>

              <v-col cols="6" md="3">
                <div class="summary-box">
                  <div class="summary-label">Absent</div>
                  <div class="summary-value">{{ monthlySummary.absent }}</div>
                </div>
              </v-col>

              <v-col cols="6" md="3">
                <div class="summary-box">
                  <div class="summary-label">Hours</div>
                  <div class="summary-value">{{ monthlySummary.totalHours }}</div>
                </div>
              </v-col>
            </v-row>

            <div v-if="reportLoading" class="report-state">
              <v-progress-circular indeterminate color="primary" size="36"></v-progress-circular>
              <div class="state-text">Loading monthly attendance...</div>
            </div>

            <v-data-table
              v-else-if="monthlyAttendanceMemo.length"
              :headers="monthlyHeaders"
              :items="monthlyAttendanceMemo"
              :items-per-page="10"
              density="comfortable"
              class="attendance-table"
              :items-per-page-options="[10, 25, 50]"
              fixed-header
              height="500"
            >
              <template v-slot:item.Date="{ item }">
                <div class="date-main">{{ formatDisplayDate(item.Date) }}</div>
              </template>

              <template v-slot:item.PunchInTime="{ item }">
                <div class="time-cell">{{ formatDisplayTime(item.PunchInTime) }}</div>
              </template>

              <template v-slot:item.PunchOutTime="{ item }">
                <div class="time-cell">{{ formatDisplayTime(item.PunchOutTime) }}</div>
              </template>

              <template v-slot:item.WorkHours="{ item }">
                <div class="hours-cell">{{ formatHours(item.WorkHours) }}</div>
              </template>

              <template v-slot:item.Status="{ item }">
                <v-chip :color="getStatusColor(item.Status)" size="small" variant="tonal" class="status-chip">
                  {{ item.Status || 'Pending' }}
                </v-chip>
              </template>
            </v-data-table>

            <div v-else class="report-state">
              <v-icon size="42" color="grey-lighten-1">mdi-calendar-blank-outline</v-icon>
              <div class="state-text">No attendance records found for this month.</div>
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
import { MONTHS, YEARS } from '../constants'
import { debounce } from '../utils/performance'

export default {
  name: 'PunchInOut',
  data() {
    const currentYear = new Date().getFullYear()
    const currentMonth = new Date().getMonth() + 1

    return {
      loading: false,
      reportLoading: false,
      punchingIn: false,
      punchingOut: false,
      exporting: false,
      
      // ADD THIS - tracks all loading operations
      activeLoadingOperations: new Set(),
      _cachedSummary: null,
      _summaryHash: 0,
      todayStatus: null,
      monthlyAttendance: [],
      selectedYear: currentYear,
      selectedMonth: currentMonth,
      years: YEARS, // FIX: Use imported constant
      months: MONTHS, // FIX: Use imported constant
      monthlyHeaders: [
        { title: 'Date', key: 'Date', sortable: true },
        { title: 'Punch In', key: 'PunchInTime', sortable: true },
        { title: 'Punch Out', key: 'PunchOutTime', sortable: true },
        { title: 'Hours', key: 'WorkHours', sortable: true },
        { title: 'Status', key: 'Status', sortable: true }
      ],
      currentTime: new Date(),
      clockInterval: null,
      
      // Cached formatters - created once, reused
      dateFormatter: new Intl.DateTimeFormat('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      }),
      
      timeFormatter: new Intl.DateTimeFormat('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      }),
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
    isAdmin() {
      return this.currentUser?.role === 'admin'
    },
    todayDate() {
      return new Date().toLocaleDateString('en-IN', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    },
    displayClock() {
      return this.currentTime.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    },
    selectedMonthName() {
      return this.months.find((month) => month.value === this.selectedMonth)?.name || ''
    },
    monthlySummary() {
      // FIX: Cache summary calculation
      if (this._cachedSummary && this._summaryHash === this.monthlyAttendance.length) {
        return this._cachedSummary
      }
      this._summaryHash = this.monthlyAttendance.length
      this._cachedSummary = this.monthlyAttendance.reduce((acc, record) => {
        const hours = Number(record.WorkHours || 0)
        acc.totalHours = `${(Number(acc.totalHours) + hours).toFixed(2)} h` 
        if (record.Status === 'Present') acc.present += 1
        else if (record.Status === 'Absent') acc.absent += 1
        else if (record.Status === 'Half Day') acc.halfDay += 1
        return acc
      }, { present: 0, absent: 0, halfDay: 0, totalHours: '0.00 h' })
      return this._cachedSummary
    },
    monthlyAttendanceMemo() {
      // Memoize the attendance data to prevent unnecessary re-renders
      return Object.freeze([...this.monthlyAttendance])
    }
  },
  mounted() {
    this.loadData()
    this.updateClock()
    this.clockInterval = setInterval(() => {
      this.updateClock()
    }, 60000)
    // FIX: Create debounced loaders
    this.debouncedLoadMonthly = debounce(this.loadMonthlyAttendance, 300)
  },
  beforeUnmount() {
    if (this.clockInterval) {
      clearInterval(this.clockInterval)
      this.clockInterval = null
    }
  },
  methods: {
    updateClock() {
      this.currentTime = new Date()
    },
    // FIX: Use batch dashboard request
    async loadData() {
      this.loading = true
      try {
        // Use batch request for better performance
        const dashboardData = await api.attendance.getDashboardData()
        this.todayStatus = dashboardData.todayStatus || null
        this.monthlyAttendance = dashboardData.monthlyAttendance || []
      } catch (err) {
        // Fallback to individual requests if batch fails
        try {
          const [today, monthly] = await Promise.all([
            api.attendance.getTodayStatus(),
            api.attendance.getMonthlyAttendance(this.selectedYear, this.selectedMonth)
          ])
          this.todayStatus = today.data || null
          this.monthlyAttendance = monthly.data || []
        } catch (fallbackErr) {
          this.showSnackbar(err.message || 'Failed to load data', 'error')
        }
      } finally {
        this.loading = false
      }
    },
    async loadMonthlyAttendance() {
      this.reportLoading = true
      try {
        const result = await api.attendance.getMonthlyAttendance(this.selectedYear, this.selectedMonth)
        this.monthlyAttendance = result.data || []
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to load monthly attendance', 'error')
      } finally {
        this.reportLoading = false
      }
    },
    async handlePunchIn() {
      this.punchingIn = true
      try {
        const result = await api.attendance.punchIn()
        this.showSnackbar(result.message || 'Punched in successfully', 'success')
        await this.loadData()
      } catch (err) {
        this.showSnackbar(err.message || 'Punch in failed', 'error')
      } finally {
        this.punchingIn = false
      }
    },
    async handlePunchOut() {
      this.punchingOut = true
      try {
        const result = await api.attendance.punchOut()
        this.showSnackbar(result.message || 'Punched out successfully', 'success')
        await this.loadData()
      } catch (err) {
        this.showSnackbar(err.message || 'Punch out failed', 'error')
      } finally {
        this.punchingOut = false
      }
    },
    async downloadReport() {
      this.exporting = true
      try {
        const result = await api.attendance.exportMonthlyAttendanceReport(this.selectedYear, this.selectedMonth)
        const { content, filename, mimeType } = result.data || {}
        if (!content || !filename) {
          throw new Error('Report content was not returned by the server')
        }

        const blob = new Blob([content], { type: mimeType || 'text/csv;charset=utf-8' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        link.href = url
        link.download = filename
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)

        this.showSnackbar('Attendance report downloaded successfully', 'success')
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to download report', 'error')
      } finally {
        this.exporting = false
      }
    },
    formatDisplayDate(dateStr) {
      if (!dateStr) return '--'
      try {
        const date = new Date(dateStr)
        return this.dateFormatter.format(date)
      } catch {
        return dateStr
      }
    },
    formatDisplayTime(timeStr) {
      if (!timeStr) return '--'
      try {
        const [hours, minutes] = timeStr.split(':').map(Number)
        const date = new Date()
        date.setHours(hours, minutes)
        return this.timeFormatter.format(date)
      } catch {
        return timeStr
      }
    },
    formatHours(value) {
      const hours = Number(value || 0)
      return `${hours.toFixed(2)} h`
    },
    getStatusColor(status) {
      const colors = {
        Present: 'success',
        Absent: 'error',
        'Half Day': 'warning',
        Leave: 'info'
      }
      return colors[status] || 'secondary'
    },
    showSnackbar(text, color) {
      this.snackbar = { show: true, text, color }
    }
  },
  watch: {
    // FIX: Watch only specific route path, not entire route
    '$route.path': function(newPath, oldPath) {
      if (newPath === '/punch' && oldPath !== '/punch') {
        this.loadData()
      }
    },
    // FIX: Debounced year/month watchers
    selectedYear: function() {
      this.debouncedLoadMonthly()
    },
    selectedMonth: function() {
      this.debouncedLoadMonthly()
    }
  }
}
</script>

<style scoped>
.punch-page {
  padding: 0;
}

.hero-card,
.panel-card,
.metric-card {
  border-radius: 18px !important;
  border: 1px solid #e2e8f0;
  background: #ffffff !important;
  box-shadow: 0 10px 24px rgba(15, 23, 42, 0.05);
}

.hero-card {
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.92) 0%, #ffffff 100%) !important;
  color: #0f172a;
}

.hero-layout {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.eyebrow {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #64748b;
}

.hero-title {
  margin: 8px 0 6px;
  font-size: clamp(1.6rem, 2vw, 2.2rem);
  line-height: 1.15;
}

.hero-subtitle {
  margin: 0;
  color: #64748b;
}

.hero-clock-wrap {
  min-width: 220px;
  padding: 18px 20px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.hero-clock-label {
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #64748b;
}

.hero-clock {
  margin-top: 6px;
  font-size: clamp(1.4rem, 2vw, 2rem);
  font-weight: 800;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
}

.section-title {
  padding: 20px 24px !important;
  font-size: 1rem;
  font-weight: 700 !important;
  color: #0f172a;
}

.section-title-wrap {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}

.section-heading {
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
}

.section-caption {
  margin-top: 4px;
  color: #64748b;
  font-size: 0.9rem;
}

.state-block {
  min-height: 260px;
  display: grid;
  place-items: center;
  text-align: center;
  color: #64748b;
}

.state-text {
  margin-top: 14px;
}

.status-list {
  display: grid;
  gap: 18px;
}

.status-row {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-bottom: 1px solid rgba(23, 50, 77, 0.08);
}

.status-row:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.status-icon {
  width: 46px;
  height: 46px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  color: #0f172a;
}

.status-icon.success {
  background: rgba(42, 157, 82, 0.14);
}

.status-icon.danger {
  background: rgba(219, 68, 55, 0.14);
}

.status-icon.neutral {
  background: rgba(15, 76, 129, 0.1);
}

.status-icon.info {
  background: rgba(74, 163, 162, 0.14);
}

.status-label {
  font-size: 0.85rem;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.status-value {
  margin-top: 4px;
  font-size: 1rem;
  font-weight: 700;
  color: #0f172a;
}

.action-card {
  height: 100%;
}

.action-panel {
  min-height: 260px;
  display: grid;
  place-items: center;
  text-align: center;
}

.action-copy {
  max-width: 420px;
  margin-bottom: 28px;
}

.action-heading {
  font-size: 1.2rem;
  font-weight: 800;
  color: #0f172a;
}

.action-text {
  margin: 10px 0 0;
  color: #64748b;
  line-height: 1.6;
}

.action-button {
  min-width: 220px;
  min-height: 52px;
  border-radius: 12px;
  font-weight: 700;
  letter-spacing: 0.02em;
  text-transform: none;
}

.completed-card {
  display: grid;
  place-items: center;
  max-width: 360px;
}

.completed-icon {
  width: 82px;
  height: 82px;
  display: grid;
  place-items: center;
  border-radius: 50%;
  background: linear-gradient(135deg, #2a9d52, #48bf84);
  color: #fff;
  margin-bottom: 18px;
  box-shadow: 0 16px 24px rgba(42, 157, 82, 0.2);
}

.metric-label {
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #64748b;
}

.metric-value {
  margin-top: 10px;
  font-size: 1.2rem;
  font-weight: 800;
  color: #0f172a;
}

.metric-value.small {
  font-size: 1.1rem;
}

.report-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.report-filter {
  min-width: 140px;
}

.primary-button,
.secondary-button {
  min-height: 44px;
  border-radius: 12px;
  font-weight: 600;
  text-transform: none;
}

.summary-grid {
  border-bottom: 1px solid #e2e8f0;
}

.summary-box {
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  background: #f8fafc;
  padding: 16px;
}

.summary-label {
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #64748b;
}

.summary-value {
  margin-top: 8px;
  font-size: 1.2rem;
  font-weight: 800;
  color: #0f172a;
}

.report-state {
  min-height: 220px;
  display: grid;
  place-items: center;
  text-align: center;
  color: #64748b;
  padding: 24px;
}

:deep(.attendance-table) {
  background: transparent !important;
}

:deep(.attendance-table thead th) {
  background: #f8fafc;
  color: #0f172a;
  font-weight: 800 !important;
  border-bottom: 1px solid #e2e8f0 !important;
}

:deep(.attendance-table tbody tr:hover) {
  background: #f8fafc;
}

.date-main,
.time-cell,
.hours-cell {
  font-weight: 700;
  color: #0f172a;
}

.status-chip {
  font-weight: 700;
}

@media (max-width: 960px) {
  .hero-clock-wrap {
    width: 100%;
  }

  .report-actions {
    width: 100%;
  }

  .report-filter,
  .primary-button,
  .secondary-button {
    width: 100%;
  }
}
</style>

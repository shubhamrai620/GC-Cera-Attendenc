<template>
  <div class="attendance-page">
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card class="hero-card" elevation="0">
          <v-card-text class="pa-6 pa-md-8">
            <div class="hero-layout">
              <div>
                <div class="eyebrow">Attendance Report</div>
                <h1 class="hero-title">Monthly Attendance</h1>
                <p class="hero-subtitle">{{ selectedMonthName }} {{ selectedYear }}</p>
              </div>

              <div class="filter-group">
                <v-select
                  v-model="selectedYear"
                  :items="years"
                  label="Year"
                  variant="solo-filled"
                  density="comfortable"
                  hide-details
                  class="filter-field"
                  @update:model-value="loadAttendance"
                ></v-select>

                <v-select
                  v-model="selectedMonth"
                  :items="months"
                  item-title="name"
                  item-value="value"
                  label="Month"
                  variant="solo-filled"
                  density="comfortable"
                  hide-details
                  class="filter-field"
                  @update:model-value="loadAttendance"
                ></v-select>

                <v-btn color="white" variant="flat" class="refresh-btn" :loading="loading" @click="loadAttendance">
                  <v-icon start>mdi-refresh</v-icon>
                  Refresh
                </v-btn>

                <v-btn
                  v-if="isAdmin"
                  color="white"
                  variant="outlined"
                  class="refresh-btn"
                  :loading="exporting"
                  @click="downloadReport"
                >
                  <v-icon start>mdi-download</v-icon>
                  Download Report
                </v-btn>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mb-6">
      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card present" elevation="0">
          <v-card-text class="pa-5">
            <div class="summary-label">Present Days</div>
            <div class="summary-value">{{ summary.present }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card absent" elevation="0">
          <v-card-text class="pa-5">
            <div class="summary-label">Absent Days</div>
            <div class="summary-value">{{ summary.absent }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card half-day" elevation="0">
          <v-card-text class="pa-5">
            <div class="summary-label">Half Days</div>
            <div class="summary-value">{{ summary.halfDay }}</div>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" sm="6" md="3">
        <v-card class="summary-card hours" elevation="0">
          <v-card-text class="pa-5">
            <div class="summary-label">Total Hours</div>
            <div class="summary-value">{{ summary.totalHours }}</div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row>
      <v-col cols="12">
        <v-card class="table-card" elevation="0">
          <v-card-title class="table-title">
            <div>
              <div class="table-heading">Attendance Details</div>
              <div class="table-caption">{{ attendanceData.length }} record{{ attendanceData.length === 1 ? '' : 's' }}</div>
            </div>
          </v-card-title>

          <v-divider></v-divider>

          <v-card-text class="pa-0">
            <div v-if="loading" class="state-block">
              <v-progress-circular indeterminate color="primary" size="42"></v-progress-circular>
              <div class="state-text">Loading attendance data...</div>
            </div>

            <v-data-table
              v-else-if="attendanceData.length"
              :headers="headers"
              :items="attendanceData"
              :items-per-page="10"
              density="comfortable"
              class="attendance-table"
            >
              <template v-slot:item.Date="{ item }">
                <div class="date-cell">
                  <div class="date-main">{{ formatDisplayDate(item.Date) }}</div>
                </div>
              </template>

              <template v-slot:item.PunchInTime="{ item }">
                <div class="time-cell">{{ formatDisplayTime(item.PunchInTime) }}</div>
              </template>

              <template v-slot:item.PunchOutTime="{ item }">
                <div class="time-cell">{{ formatDisplayTime(item.PunchOutTime) }}</div>
              </template>

              <template v-slot:item.WorkHours="{ item }">
                <div class="hours-cell">{{ formatWorkHours(item.WorkHours) }}</div>
              </template>

              <template v-slot:item.Status="{ item }">
                <v-chip :color="getStatusColor(item.Status)" size="small" variant="tonal" class="status-chip">
                  {{ item.Status || 'Pending' }}
                </v-chip>
              </template>
            </v-data-table>

            <div v-else class="state-block">
              <v-icon size="52" color="grey-lighten-1">mdi-calendar-blank-outline</v-icon>
              <div class="state-title">No attendance records found</div>
              <div class="state-text">Try another month or year.</div>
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
  name: 'MonthlyAttendance',
  data() {
    const currentYear = new Date().getFullYear()
    const currentMonth = new Date().getMonth() + 1

    return {
      loading: false,
      exporting: false,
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
        { title: 'Date', key: 'Date', width: '24%' },
        { title: 'Punch In', key: 'PunchInTime', width: '22%' },
        { title: 'Punch Out', key: 'PunchOutTime', width: '22%' },
        { title: 'Work Hours', key: 'WorkHours', width: '16%' },
        { title: 'Status', key: 'Status', width: '16%' }
      ],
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
    selectedMonthName() {
      return this.months.find((month) => month.value === this.selectedMonth)?.name || ''
    },
    summary() {
      return this.attendanceData.reduce((acc, record) => {
        const hours = Number(record.WorkHours || 0)
        acc.totalHours = (Number(acc.totalHours) + hours).toFixed(2)

        if (record.Status === 'Present') acc.present += 1
        else if (record.Status === 'Absent') acc.absent += 1
        else if (record.Status === 'Half Day') acc.halfDay += 1

        return acc
      }, {
        present: 0,
        absent: 0,
        halfDay: 0,
        totalHours: '0.00'
      })
    }
  },
  mounted() {
    this.loadAttendance()
  },
  methods: {
    async loadAttendance() {
      this.loading = true
      try {
        const result = await api.attendance.getMonthlyAttendance(this.selectedYear, this.selectedMonth)
        this.attendanceData = result.data || []
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to load attendance', 'error')
      } finally {
        this.loading = false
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
    formatDisplayDate(value) {
      if (!value) return '--'

      const [year, month, day] = String(value).split('-').map(Number)
      if (!year || !month || !day) return value

      return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    },
    formatDisplayTime(value) {
      if (!value) return '--'

      const match = String(value).match(/^(\d{2}):(\d{2})(?::(\d{2}))?$/)
      if (!match) return value

      const [, hours, minutes, seconds = '00'] = match
      const date = new Date(2000, 0, 1, Number(hours), Number(minutes), Number(seconds))

      return date.toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      })
    },
    formatWorkHours(value) {
      if (value === null || value === undefined || value === '') return '--'
      return `${Number(value).toFixed(2)} h`
    },
    getStatusColor(status) {
      const colors = {
        Present: 'success',
        Absent: 'error',
        'Half Day': 'warning',
        Holiday: 'info',
        Leave: 'secondary'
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
.attendance-page {
  padding: 0;
}

.hero-card,
.summary-card,
.table-card {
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
  gap: 20px;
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

.filter-group {
  display: flex;
  gap: 12px;
  align-items: center;
  flex-wrap: wrap;
}

.filter-field {
  min-width: 140px;
}

.refresh-btn {
  min-height: 48px;
  border-radius: 12px;
  color: #0f172a !important;
  font-weight: 600;
  text-transform: none;
}

.summary-card {
  overflow: hidden;
}

.summary-card.present {
  border-top: 4px solid #2a9d52;
}

.summary-card.absent {
  border-top: 4px solid #db4437;
}

.summary-card.half-day {
  border-top: 4px solid #f4a62a;
}

.summary-card.hours {
  border-top: 4px solid #1f6aa5;
}

.summary-label {
  font-size: 0.82rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: #64748b;
}

.summary-value {
  margin-top: 10px;
  font-size: 1.55rem;
  font-weight: 800;
  color: #0f172a;
}

.table-title {
  padding: 22px 24px !important;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.table-heading {
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
}

.table-caption {
  margin-top: 4px;
  color: #64748b;
  font-size: 0.9rem;
}

.state-block {
  min-height: 320px;
  display: grid;
  place-items: center;
  text-align: center;
  color: #5d7488;
  padding: 24px;
}

.state-title {
  margin-top: 16px;
  font-size: 1.1rem;
  font-weight: 700;
  color: #0f172a;
}

.state-text {
  margin-top: 10px;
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
  .filter-group {
    width: 100%;
  }

  .filter-field {
    flex: 1 1 140px;
  }

  .refresh-btn {
    width: 100%;
  }
}
</style>

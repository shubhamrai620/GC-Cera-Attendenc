<template>
  <div class="leave-page">
    <v-row class="mb-6">
      <v-col cols="12">
        <v-card class="hero-card" elevation="0">
          <v-card-text class="pa-6 pa-md-8">
            <div class="hero-layout">
              <div>
                <div class="eyebrow">Leave Management</div>
                <h1 class="hero-title">Apply and Track Leave</h1>
                <p class="hero-subtitle">Simple, mobile-first leave requests with clear approval tracking.</p>
              </div>

              <div class="hero-stats">
                <div class="hero-stat">
                  <span class="hero-stat-label">My Requests</span>
                  <span class="hero-stat-value">{{ myLeaves.length }}</span>
                </div>
                <div class="hero-stat">
                  <span class="hero-stat-label">Pending</span>
                  <span class="hero-stat-value">{{ pendingLeavesCount }}</span>
                </div>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row class="mb-6">
      <v-col cols="12" lg="4">
        <v-card class="panel-card" elevation="0">
          <v-card-title class="panel-title">Apply Leave</v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pa-6">
            <v-form @submit.prevent="submitLeave">
              <v-select
                v-model="leaveForm.leaveType"
                :items="leaveTypes"
                label="Leave Type"
                variant="outlined"
                class="mb-4"
              ></v-select>

              <v-text-field
                v-model="leaveForm.fromDate"
                label="From Date"
                type="date"
                variant="outlined"
                class="mb-4"
              ></v-text-field>

              <v-text-field
                v-model="leaveForm.toDate"
                label="To Date"
                type="date"
                variant="outlined"
                class="mb-4"
              ></v-text-field>

              <v-textarea
                v-model="leaveForm.reason"
                label="Reason"
                variant="outlined"
                rows="4"
                class="mb-4"
              ></v-textarea>

              <v-btn type="submit" color="primary" class="primary-btn" block :loading="submitting">
                Submit Leave Request
              </v-btn>
            </v-form>
          </v-card-text>
        </v-card>
      </v-col>

      <v-col cols="12" lg="8">
        <v-card class="panel-card" elevation="0">
          <v-card-title class="panel-title">My Leave Requests</v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pa-0">
            <v-data-table
              :headers="myHeaders"
              :items="myLeaves"
              :loading="loading"
              density="comfortable"
              class="data-table"
            >
              <template v-slot:item.LeaveType="{ item }">
                <span class="text-strong">{{ item.LeaveType }}</span>
              </template>

              <template v-slot:item.dateRange="{ item }">
                <div class="range-cell">{{ formatDate(item.FromDate) }} to {{ formatDate(item.ToDate) }}</div>
              </template>

              <template v-slot:item.Days="{ item }">
                <span class="text-strong">{{ item.Days }}</span>
              </template>

              <template v-slot:item.Status="{ item }">
                <v-chip :color="statusColor(item.Status)" size="small" variant="tonal" class="chip-strong">
                  {{ item.Status }}
                </v-chip>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-row v-if="canReviewLeaves">
      <v-col cols="12">
        <v-card class="panel-card" elevation="0">
          <v-card-title class="panel-title">
            <div>
              <div class="panel-heading">{{ isAdmin ? 'Approval Queue' : 'Team Leave Requests' }}</div>
              <div class="panel-caption">Approve or reject leave requests with remarks.</div>
            </div>
          </v-card-title>
          <v-divider></v-divider>
          <v-card-text class="pa-0">
            <v-data-table
              :headers="adminHeaders"
              :items="allLeaves"
              :loading="loadingAdmin"
              density="comfortable"
              class="data-table"
            >
              <template v-slot:item.employee="{ item }">
                <div class="name-cell">
                  <div class="name-main">{{ item.UserName }}</div>
                  <div class="name-sub">{{ item.UserEmail }}</div>
                </div>
              </template>

              <template v-slot:item.LeaveType="{ item }">
                <span class="text-strong">{{ item.LeaveType }}</span>
              </template>

              <template v-slot:item.dateRange="{ item }">
                <div class="range-cell">{{ formatDate(item.FromDate) }} to {{ formatDate(item.ToDate) }}</div>
              </template>

              <template v-slot:item.Status="{ item }">
                <v-chip :color="statusColor(item.Status)" size="small" variant="tonal" class="chip-strong">
                  {{ item.Status }}
                </v-chip>
              </template>

              <template v-slot:item.actions="{ item }">
                <div class="row-actions" v-if="item.Status === 'Pending'">
                  <v-btn size="small" color="success" variant="tonal" @click="openReviewDialog(item, 'Approved')">Approve</v-btn>
                  <v-btn size="small" color="error" variant="tonal" @click="openReviewDialog(item, 'Rejected')">Reject</v-btn>
                </div>
                <span v-else class="name-sub">{{ item.ReviewedBy || '--' }}</span>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <v-dialog v-model="reviewDialog.show" max-width="520">
      <v-card class="dialog-card">
        <v-card-title class="dialog-title">{{ reviewDialog.status }} Leave Request</v-card-title>
        <v-divider></v-divider>
        <v-card-text class="pa-6">
          <div class="mb-4">
            <div class="name-main">{{ reviewDialog.item?.UserName }}</div>
            <div class="name-sub">{{ reviewDialog.item?.LeaveType }} | {{ formatDate(reviewDialog.item?.FromDate) }} to {{ formatDate(reviewDialog.item?.ToDate) }}</div>
          </div>

          <v-textarea
            v-model="reviewDialog.remarks"
            :label="isAdmin ? 'Admin Remarks' : 'Manager Remarks'"
            rows="4"
            variant="outlined"
          ></v-textarea>
        </v-card-text>
        <v-card-actions class="px-6 pb-6">
          <v-spacer></v-spacer>
          <v-btn variant="text" @click="reviewDialog.show = false">Cancel</v-btn>
          <v-btn :color="reviewDialog.status === 'Approved' ? 'success' : 'error'" @click="submitReview">Confirm</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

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

const emptyLeaveForm = () => ({
  leaveType: 'Casual Leave',
  fromDate: '',
  toDate: '',
  reason: ''
})

export default {
  name: 'LeaveManagement',
  data() {
    return {
      loading: false,
      loadingAdmin: false,
      submitting: false,
      myLeaves: [],
      allLeaves: [],
      leaveTypes: ['Casual Leave', 'Sick Leave', 'Earned Leave', 'Emergency Leave'],
      leaveForm: emptyLeaveForm(),
      snackbar: { show: false, text: '', color: 'success' },
      reviewDialog: {
        show: false,
        item: null,
        status: 'Approved',
        remarks: ''
      },
      myHeaders: [
        { title: 'Type', key: 'LeaveType' },
        { title: 'Dates', key: 'dateRange', sortable: false },
        { title: 'Days', key: 'Days' },
        { title: 'Status', key: 'Status' }
      ],
      adminHeaders: [
        { title: 'Employee', key: 'employee', sortable: false },
        { title: 'Type', key: 'LeaveType' },
        { title: 'Dates', key: 'dateRange', sortable: false },
        { title: 'Days', key: 'Days' },
        { title: 'Status', key: 'Status' },
        { title: 'Action', key: 'actions', sortable: false }
      ]
    }
  },
  computed: {
    currentUser() {
      return api.auth.getCurrentUser()
    },
    isAdmin() {
      return this.currentUser?.role === 'admin'
    },
    canReviewLeaves() {
      const role = String(this.currentUser?.role || '').toLowerCase()
      return ['admin', 'manager', 'senior manager', 'operation head'].includes(role)
    },
    pendingLeavesCount() {
      return this.myLeaves.filter((item) => item.Status === 'Pending').length
    }
  },
  mounted() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const mine = await api.leaves.getMine()
        this.myLeaves = mine.data || []
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to load leave requests', 'error')
      } finally {
        this.loading = false
      }

      if (this.canReviewLeaves) {
        this.loadingAdmin = true
        try {
          const all = this.isAdmin
            ? await api.leaves.getAll()
            : await api.leaves.getApprovals()
          this.allLeaves = all.data || []
        } catch (err) {
          this.showSnackbar(err.message || 'Failed to load leave approval queue', 'error')
        } finally {
          this.loadingAdmin = false
        }
      }
    },
    async submitLeave() {
      this.submitting = true
      try {
        await api.leaves.apply(this.leaveForm)
        this.showSnackbar('Leave request submitted successfully', 'success')
        this.leaveForm = emptyLeaveForm()
        await this.loadData()
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to submit leave request', 'error')
      } finally {
        this.submitting = false
      }
    },
    openReviewDialog(item, status) {
      this.reviewDialog = {
        show: true,
        item,
        status,
        remarks: item.AdminRemarks || ''
      }
    },
    async submitReview() {
      try {
        await api.leaves.updateStatus(
          this.reviewDialog.item.LeaveID,
          this.reviewDialog.status,
          this.reviewDialog.remarks
        )
        this.reviewDialog.show = false
        this.showSnackbar(`Leave request ${this.reviewDialog.status.toLowerCase()} successfully`, 'success')
        await this.loadData()
      } catch (err) {
        this.showSnackbar(err.message || 'Failed to update leave request', 'error')
      }
    },
    formatDate(value) {
      if (!value) return '--'
      const [year, month, day] = String(value).split('-').map(Number)
      if (!year || !month || !day) return value
      return new Date(year, month - 1, day).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    },
    statusColor(status) {
      return {
        Pending: 'warning',
        Approved: 'success',
        Rejected: 'error'
      }[status] || 'grey'
    },
    showSnackbar(text, color) {
      this.snackbar = { show: true, text, color }
    }
  }
}
</script>

<style scoped>
.leave-page {
  padding: 0;
}

.hero-card,
.panel-card,
.dialog-card {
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
  gap: 18px;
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
}

.hero-subtitle {
  margin: 0;
  max-width: 620px;
  color: #64748b;
}

.hero-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.hero-stat {
  min-width: 120px;
  padding: 16px;
  border-radius: 14px;
  background: #f8fafc;
  border: 1px solid #e2e8f0;
}

.hero-stat-label {
  display: block;
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #64748b;
}

.hero-stat-value {
  display: block;
  margin-top: 8px;
  font-size: 1.45rem;
  font-weight: 800;
  color: #0f172a;
}

.panel-title {
  padding: 20px 24px !important;
  font-size: 1rem;
  font-weight: 800 !important;
  color: #0f172a;
}

.panel-heading {
  font-size: 1rem;
  font-weight: 800;
  color: #0f172a;
}

.panel-caption,
.name-sub {
  color: #64748b;
  font-size: 0.9rem;
}

.primary-btn {
  min-height: 48px;
  border-radius: 12px;
  font-weight: 700;
  text-transform: none;
}

:deep(.data-table thead th) {
  background: #f8fafc;
  color: #0f172a;
  font-weight: 800 !important;
}

:deep(.data-table tbody tr:hover) {
  background: #f8fafc;
}

.text-strong,
.name-main {
  font-weight: 700;
  color: #0f172a;
}

.chip-strong {
  font-weight: 700;
}

.range-cell,
.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.dialog-title {
  padding: 22px 24px !important;
  font-size: 1.05rem;
  font-weight: 800;
  color: #0f172a;
}
</style>

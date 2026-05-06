// Performance: Static data frozen to prevent reactivity overhead
export const MONTHS = Object.freeze([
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
])

export const YEARS = Object.freeze([
  new Date().getFullYear() - 1,
  new Date().getFullYear(),
  new Date().getFullYear() + 1
])

export const LEAVE_TYPES = Object.freeze([
  'Casual Leave', 
  'Sick Leave', 
  'Earned Leave', 
  'Emergency Leave'
])

export const ROLE_OPTIONS = Object.freeze([
  'employee', 
  'manager', 
  'senior manager', 
  'operation head', 
  'admin'
])

export const STATUS_COLORS = Object.freeze({
  Present: 'success',
  Absent: 'error',
  'Half Day': 'warning',
  Holiday: 'info',
  Leave: 'secondary',
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'error'
})

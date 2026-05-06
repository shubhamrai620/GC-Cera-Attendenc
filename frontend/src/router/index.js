import { createRouter, createWebHistory } from 'vue-router'
import api from '../../api-utils'

// FIX: Lazy load all components
const Login = () => import(/* webpackChunkName: "login" */ '../views/Login.vue')
const PunchInOut = () => import(/* webpackChunkName: "punch" */ '../views/PunchInOut.vue')
const AdminPanel = () => import(/* webpackChunkName: "admin" */ '../views/AdminPanel.vue')
const LeaveManagement = () => import(/* webpackChunkName: "leave" */ '../views/LeaveManagement.vue')
const MonthlyAttendance = () => import(/* webpackChunkName: "attendance" */ '../views/MonthlyAttendance.vue')
const NotFound = () => import(/* webpackChunkName: "notfound" */ '../views/NotFound.vue')

const routes = [
  { path: '/', name: 'Login', component: Login },
  { path: '/punch', name: 'PunchInOut', component: PunchInOut, meta: { requiresAuth: true } },
  { path: '/attendance', redirect: '/punch' },
  { path: '/monthly-attendance', name: 'MonthlyAttendance', component: MonthlyAttendance, meta: { requiresAuth: true } },
  { path: '/leave', name: 'LeaveManagement', component: LeaveManagement, meta: { requiresAuth: true } },
  { path: '/admin', name: 'AdminPanel', component: AdminPanel, meta: { requiresAuth: true, requiresAdmin: true } },
  { path: '/:pathMatch(.*)*', name: 'NotFound', component: NotFound }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

let sessionCheckPromise = null

// FIX: Optimized navigation guard
router.beforeEach(async (to, from, next) => {
  if (!to.matched.some(record => record.meta.requiresAuth)) {
    return next()
  }

  // Don't block navigation if already authenticated
  if (api.auth.isAuthenticated()) {
    const user = api.auth.getCurrentUser()
    
    // Check admin requirement without waiting for session restore
    if (to.matched.some(record => record.meta.requiresAdmin)) {
      if (user?.role !== 'admin') {
        return next('/punch')
      }
    }
    
    // Restore session in background if needed
    if (!user) {
      try {
        if (!sessionCheckPromise) {
          sessionCheckPromise = api.auth.restoreSession()
        }
        const restoredUser = await sessionCheckPromise
        sessionCheckPromise = null
        
        if (!restoredUser) {
          return next('/')
        }
        
        // Re-check admin after restore
        if (to.matched.some(record => record.meta.requiresAdmin) && restoredUser?.role !== 'admin') {
          return next('/punch')
        }
      } catch (error) {
        console.error('Navigation guard error:', error)
        sessionCheckPromise = null
        return next('/')
      }
    }
    
    return next()
  }
  
  // Not authenticated, redirect to login
  next('/')
})

export default router

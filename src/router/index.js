import { createRouter, createWebHistory } from 'vue-router'
import api from '../../api-utils'
import Login from '../views/Login.vue'
import PunchInOut from '../views/PunchInOut.vue'
import MonthlyAttendance from '../views/MonthlyAttendance.vue'
import AdminPanel from '../views/AdminPanel.vue'

const routes = [
  {
    path: '/',
    name: 'Login',
    component: Login
  },
  {
    path: '/punch',
    name: 'PunchInOut',
    component: PunchInOut,
    meta: { requiresAuth: true }
  },
  {
    path: '/attendance',
    name: 'MonthlyAttendance',
    component: MonthlyAttendance,
    meta: { requiresAuth: true }
  },
  {
    path: '/admin',
    name: 'AdminPanel',
    component: AdminPanel,
    meta: { requiresAuth: true, requiresAdmin: true }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: () => import('../views/NotFound.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, from, next) => {
  if (to.matched.some(record => record.meta.requiresAuth)) {
    if (!api.auth.isAuthenticated()) {
      next('/')
    } else {
      const user = api.auth.getCurrentUser()
      if (to.matched.some(record => record.meta.requiresAdmin)) {
        if (user?.role !== 'admin') {
          next('/punch')
        } else {
          next()
        }
      } else {
        next()
      }
    }
  } else {
    next()
  }
})

export default router

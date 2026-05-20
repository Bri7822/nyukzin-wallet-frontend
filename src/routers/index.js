import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth.store.js'
import AppLayout  from '@/components/layout/AppLayout.vue'
import AuthLayout from '@/components/layout/AuthLayout.vue'

const routes = [

  // ── Auth routes (public) — wrapped in AuthLayout ──────────────────────────
  {
    path: '/',
    component: AuthLayout,
    children: [
      {
        path: '',
        name: 'Home',
        component: () => import('@/views/HomeView.vue'),
        meta: { public: true },
      },
      {
        path: 'login',
        name: 'Login',
        component: () => import('@/views/auth/LoginView.vue'),
        meta: { public: true },
      },
      {
        path: 'register',
        name: 'Register',
        component: () => import('@/views/auth/RegisterView.vue'),
        meta: { public: true },
      },
      {
        path: 'forgot-password',
        name: 'ForgotPassword',
        component: () => import('@/views/auth/ForgotPasswordView.vue'),
        meta: { public: true },
      },
      {
        path: 'reset-password',
        name: 'ResetPassword',
        component: () => import('@/views/auth/ResetPasswordView.vue'),
        meta: { public: true },
      },
      {
        path: 'verify-email',
        name: 'VerifyEmail',
        component: () => import('@/views/auth/VerifyEmailView.vue'),
        meta: { public: true },
      },
    ],
  },

  // ── Authenticated shell ───────────────────────────────────────────────────
  {
    path: '/',
    component: AppLayout,
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/user/DashboardView.vue'),
        meta: { requiresAuth: true },
      },
      {
        path: 'transfer',
        name: 'Transfer',
        component: () => import('@/views/user/TransferView.vue'),
        meta: { requiresAuth: true, userOnly: true },
      },
      {
        path: 'receive',
        name: 'Receive',
        component: () => import('@/views/user/ReceiveView.vue'),
        meta: { requiresAuth: true, userOnly: true },
      },
      {
        path: 'withdraw',
        name: 'Withdraw',
        component: () => import('@/views/user/WithdrawView.vue'),
        meta: { requiresAuth: true, userOnly: true },
      },
      {
        path: 'topup',
        name: 'TopUp',
        component: () => import('@/views/user/TopUpView.vue'),
        meta: { requiresAuth: true, userOnly: true },
      },
      {
        path: 'history',
        name: 'History',
        component: () => import('@/views/user/HistoryView.vue'),
        meta: { requiresAuth: true, userOnly: true },
      },
      {
        path: 'payment/paystack/callback',
        name: 'PaystackCallback',
        component: () => import('@/views/user/PaystackCallbackView.vue'),
        meta: { requiresAuth: true, userOnly: true },
      },
      {
        path: 'admin',
        name: 'AdminDashboard',
        component: () => import('@/views/admin/AdminDashboardView.vue'),
        meta: { requiresAuth: true, adminOnly: true },
      },
      {
        path: 'admin/users',
        name: 'AdminUsers',
        component: () => import('@/views/admin/AdminUsersView.vue'),
        meta: { requiresAuth: true, adminOnly: true },
      },
      {
        path: 'admin/transactions',
        name: 'AdminTransactions',
        component: () => import('@/views/admin/AdminTransactionsView.vue'),
        meta: { requiresAuth: true, adminOnly: true },
      },
    ],
  },

  // ── Catch-all ─────────────────────────────────────────────────────────────
  { path: '/:pathMatch(.*)*', redirect: '/' },  // ← was '/login'
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// ── Navigation Guard ──────────────────────────────────────────────────────────
router.beforeEach((to, from, next) => {
  const auth = useAuthStore()

  if (to.meta.public) {
    if (auth.isLoggedIn) {
      return next(auth.isAdmin ? '/admin' : '/dashboard')
    }
    return next()
  }

  if (to.meta.requiresAuth && !auth.isLoggedIn) return next('/')  // ← was '/login'
  if (to.meta.adminOnly    && !auth.isAdmin)     return next('/dashboard')
  if (to.meta.userOnly     &&  auth.isAdmin)     return next('/admin')

  next()
})

export default router
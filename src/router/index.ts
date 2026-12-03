import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/dashboard' },
  {
    path: '/dashboard',
    name: 'dashboard',
    component: () => import('@/views/DashboardView.vue'),
    meta: { title: 'Dashboard' }
  },
  {
    path: '/settings',
    name: 'settings',
    component: () => import('@/views/SettingsView.vue'),
    meta: { title: 'Settings' }
  },
  {
    path: '/auth/login',
    name: 'login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { layout: 'blank', title: 'Sign In' }
  },
  {
    path: '/auth/register',
    name: 'register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { layout: 'blank', title: 'Create Account' }
  },
  {
    path: '/auth/forgot-password',
    name: 'forgot-password',
    component: () => import('@/views/auth/ForgotPasswordView.vue'),
    meta: { layout: 'blank', title: 'Forgot Password' }
  },
  {
    path: '/auth/reset-password',
    name: 'reset-password',
    component: () => import('@/views/auth/ResetPasswordView.vue'),
    meta: { layout: 'blank', title: 'Reset Password' }
  },
  {
    path: '/auth/two-factor',
    name: 'two-factor',
    component: () => import('@/views/auth/TwoFactorView.vue'),
    meta: { layout: 'blank', title: 'Two-Factor Auth' }
  },
  {
    path: '/errors/403',
    name: 'forbidden',
    component: () => import('@/views/errors/ForbiddenView.vue'),
    meta: { layout: 'blank', title: '403 Forbidden' }
  },
  {
    path: '/errors/500',
    name: 'server-error',
    component: () => import('@/views/errors/ServerErrorView.vue'),
    meta: { layout: 'blank', title: '500 Internal Server Error' }
  },
  {
    path: '/errors/503',
    name: 'maintenance',
    component: () => import('@/views/errors/MaintenanceView.vue'),
    meta: { layout: 'blank', title: '503 Maintenance' }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: () => import('@/views/errors/NotFoundView.vue'),
    meta: { layout: 'blank', title: '404 Not Found' }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 };
  }
});

router.afterEach((to) => {
  const title = to.meta?.title ? `${String(to.meta.title)} · Vexa` : 'Vexa Dashboard';
  document.title = title;
});

export default router;

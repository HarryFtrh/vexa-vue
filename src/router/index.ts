import { createRouter, createWebHistory } from 'vue-router';
import { ROUTE_PERMISSIONS } from '@/sdk';
import { useAbilityStore } from '@/stores/ability';

declare module 'vue-router' {
  interface RouteMeta {
    layout?: 'default' | 'blank';
    action?: string;
    subject?: string;
  }
}

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/dashboards/analytics' },
    {
      path: '/dashboards/analytics',
      name: 'analytics',
      component: () => import('@/views/dashboards/AnalyticsView.vue')
    },
    { path: '/dashboards/crm', name: 'crm', component: () => import('@/views/dashboards/CrmView.vue') },
    {
      path: '/dashboards/ecommerce',
      name: 'ecommerce',
      component: () => import('@/views/dashboards/EcommerceView.vue')
    },
    {
      path: '/apps/users',
      name: 'users',
      meta: { action: 'view', subject: 'users' },
      component: () => import('@/views/apps/UsersView.vue')
    },
    { path: '/apps/roles', name: 'roles', component: () => import('@/views/apps/RolesView.vue') },
    {
      path: '/apps/invoice',
      name: 'invoice',
      meta: { action: 'view', subject: 'invoices' },
      component: () => import('@/views/apps/InvoiceView.vue')
    },
    { path: '/apps/kanban', name: 'kanban', component: () => import('@/views/apps/KanbanView.vue') },
    { path: '/apps/chat', name: 'chat', component: () => import('@/views/apps/ChatView.vue') },
    { path: '/apps/email', name: 'email', component: () => import('@/views/apps/EmailView.vue') },
    { path: '/apps/calendar', name: 'calendar', component: () => import('@/views/apps/CalendarView.vue') },
    {
      path: '/apps/files',
      name: 'file-manager',
      component: () => import('@/views/apps/FileManagerView.vue')
    },
    {
      path: '/apps/indonesia-map',
      name: 'indonesia-map',
      component: () => import('@/views/apps/IndonesiaMapView.vue')
    },
    {
      path: '/system/api-keys',
      name: 'api-keys',
      meta: { action: 'view', subject: 'api-keys' },
      component: () => import('@/views/system/ApiKeysView.vue')
    },
    {
      path: '/system/audit-logs',
      name: 'audit-logs',
      meta: { action: 'view', subject: 'audit-logs' },
      component: () => import('@/views/system/AuditLogsView.vue')
    },
    {
      path: '/system/features',
      name: 'feature-flags',
      meta: { action: 'view', subject: 'features' },
      component: () => import('@/views/system/FeatureFlagsView.vue')
    },
    {
      path: '/system/queues',
      name: 'queues-health',
      meta: { action: 'view', subject: 'queues' },
      component: () => import('@/views/system/QueuesHealthView.vue')
    },
    {
      path: '/ui/components',
      name: 'ui-components',
      component: () => import('@/views/ui/UiComponentsView.vue')
    },
    { path: '/ui/charts', name: 'ui-charts', component: () => import('@/views/ui/ChartsView.vue') },
    { path: '/ui/tables', name: 'ui-tables', component: () => import('@/views/ui/DataTablesView.vue') },
    { path: '/ui/forms', name: 'ui-forms', component: () => import('@/views/ui/FormsWizardView.vue') },
    {
      path: '/ui/import-wizard',
      name: 'ui-import-wizard',
      component: () => import('@/views/ui/ImportWizardView.vue')
    },
    { path: '/ui/tokens', name: 'ui-tokens', component: () => import('@/views/ui/TokensExplorerView.vue') },
    { path: '/pages/profile', name: 'profile', component: () => import('@/views/pages/ProfileView.vue') },
    {
      path: '/pages/notifications',
      name: 'notifications',
      component: () => import('@/views/pages/NotificationsView.vue')
    },
    { path: '/pages/settings', name: 'settings', component: () => import('@/views/pages/SettingsView.vue') },
    { path: '/pages/billing', name: 'billing', component: () => import('@/views/pages/BillingView.vue') },
    { path: '/pages/pricing', name: 'pricing', component: () => import('@/views/pages/PricingView.vue') },
    {
      path: '/auth/login',
      name: 'login',
      meta: { layout: 'blank' },
      component: () => import('@/views/auth/LoginView.vue')
    },
    {
      path: '/auth/register',
      name: 'register',
      meta: { layout: 'blank' },
      component: () => import('@/views/auth/RegisterView.vue')
    },
    {
      path: '/auth/forgot-password',
      name: 'forgot-password',
      meta: { layout: 'blank' },
      component: () => import('@/views/auth/ForgotPasswordView.vue')
    },
    {
      path: '/auth/reset-password',
      name: 'reset-password',
      meta: { layout: 'blank' },
      component: () => import('@/views/auth/ResetPasswordView.vue')
    },
    {
      path: '/auth/two-factor',
      name: 'two-factor',
      meta: { layout: 'blank' },
      component: () => import('@/views/auth/TwoFactorView.vue')
    },
    {
      path: '/errors/403',
      name: 'forbidden',
      meta: { layout: 'blank' },
      component: () => import('@/views/errors/ForbiddenView.vue')
    },
    {
      path: '/errors/500',
      name: 'server-error',
      meta: { layout: 'blank' },
      component: () => import('@/views/errors/ServerErrorView.vue')
    },
    {
      path: '/errors/503',
      name: 'maintenance',
      meta: { layout: 'blank' },
      component: () => import('@/views/errors/MaintenanceView.vue')
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      meta: { layout: 'blank' },
      component: () => import('@/views/errors/NotFoundView.vue')
    }
  ]
});

// CASL RBAC Route Guard via Pinia useAbilityStore -> redirect unauthorized navigation to /errors/403
router.beforeEach((to) => {
  const abilityStore = useAbilityStore();
  if (to.meta.action && to.meta.subject) {
    if (!abilityStore.can(to.meta.action, to.meta.subject)) return '/errors/403';
    return true;
  }
  const required = ROUTE_PERMISSIONS[to.path];
  if (required && !abilityStore.can(required)) return '/errors/403';
  return true;
});

// Auto-recover if Vite re-optimizes a lazy route dependency in dev (504 Outdated Optimize Dep)
router.onError((err, to) => {
  if (err?.message?.includes('Failed to fetch dynamically imported module')) {
    const key = 'vexa-chunk-reload';
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, '1');
      window.location.assign(to.fullPath);
    }
  }
});

router.afterEach(() => {
  sessionStorage.removeItem('vexa-chunk-reload');
});

export default router;

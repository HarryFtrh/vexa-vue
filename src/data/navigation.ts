import type { NavGroup } from './types';

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    items: [
      {
        title: 'Dashboards',
        icon: 'LayoutDashboard',
        children: [
          { title: 'Analytics', to: '/dashboards/analytics', icon: 'TrendingUp' },
          { title: 'CRM', to: '/dashboards/crm', icon: 'Briefcase' },
          { title: 'eCommerce', to: '/dashboards/ecommerce', icon: 'ShoppingBag' }
        ]
      }
    ]
  },
  {
    heading: 'WORKSPACE',
    items: [
      {
        title: 'Apps',
        icon: 'LayoutGrid',
        children: [
          {
            title: 'Users',
            to: '/apps/users',
            icon: 'Users',
            action: 'view',
            subject: 'users',
            permission: 'users:view'
          },
          { title: 'Roles & RBAC', to: '/apps/roles', icon: 'KeyRound' },
          {
            title: 'Invoice',
            to: '/apps/invoice',
            icon: 'FileText',
            action: 'view',
            subject: 'invoices',
            permission: 'invoices:view'
          },
          { title: 'Kanban', to: '/apps/kanban', icon: 'Kanban' },
          { title: 'Chat', to: '/apps/chat', icon: 'MessageSquare' },
          { title: 'Email', to: '/apps/email', icon: 'Mail' },
          { title: 'Calendar', to: '/apps/calendar', icon: 'Calendar' },
          { title: 'File Manager', to: '/apps/files', icon: 'FolderOpen' },
          { title: 'Indonesia Map', to: '/apps/indonesia-map', icon: 'MapPin' }
        ]
      },
      {
        title: 'Operations',
        icon: 'Activity',
        children: [
          {
            title: 'API Keys & Webhooks',
            to: '/system/api-keys',
            icon: 'Webhook',
            action: 'view',
            subject: 'api-keys',
            permission: 'api-keys:view'
          },
          {
            title: 'Audit Logs',
            to: '/system/audit-logs',
            icon: 'ScrollText',
            action: 'view',
            subject: 'audit-logs',
            permission: 'audit-logs:view'
          },
          {
            title: 'Feature Flags',
            to: '/system/features',
            icon: 'ToggleRight',
            action: 'view',
            subject: 'features',
            permission: 'features:view'
          },
          {
            title: 'Health & Queues',
            to: '/system/queues',
            icon: 'Activity',
            action: 'view',
            subject: 'queues',
            permission: 'queues:view'
          }
        ]
      },
      {
        title: 'UI Kit',
        icon: 'Layers',
        children: [
          { title: 'Components', to: '/ui/components', icon: 'Layers' },
          { title: 'Data Tables', to: '/ui/tables', icon: 'Table' },
          { title: 'Charts', to: '/ui/charts', icon: 'BarChart3' },
          { title: 'Forms & Wizard', to: '/ui/forms', icon: 'ClipboardList' },
          { title: 'CSV Import & Schema', to: '/ui/import-wizard', icon: 'Upload' },
          { title: 'Design Tokens', to: '/ui/tokens', icon: 'Palette' }
        ]
      }
    ]
  },
  {
    heading: 'ACCOUNT',
    items: [
      {
        title: 'Account & Billing',
        icon: 'UserCircle',
        children: [
          { title: 'User Profile', to: '/pages/profile', icon: 'UserCircle' },
          { title: 'Notifications', to: '/pages/notifications', icon: 'Bell' },
          { title: 'Account Settings', to: '/pages/settings', icon: 'Settings' },
          { title: 'Billing & Usage', to: '/pages/billing', icon: 'CreditCard' },
          { title: 'Pricing', to: '/pages/pricing', icon: 'DollarSign' }
        ]
      },
      {
        title: 'Authentication',
        icon: 'ShieldCheck',
        children: [
          { title: 'Login', to: '/auth/login', icon: 'LogIn' },
          { title: 'Register', to: '/auth/register', icon: 'UserPlus' },
          { title: 'Forgot Password', to: '/auth/forgot-password', icon: 'Mail' },
          { title: 'Reset Password', to: '/auth/reset-password', icon: 'LockKeyhole' },
          { title: 'Two-Factor (2FA)', to: '/auth/two-factor', icon: 'Smartphone' },
          { title: '403 Forbidden', to: '/errors/403', icon: 'ShieldBan' },
          { title: '500 Server Error', to: '/errors/500', icon: 'ServerCrash' },
          { title: '503 Maintenance', to: '/errors/503', icon: 'Wrench' }
        ]
      }
    ]
  }
];

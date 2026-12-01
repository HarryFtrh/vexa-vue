import type { NavGroup } from './types';

export const NAVIGATION_GROUPS: NavGroup[] = [
  {
    items: [
      {
        title: 'Dashboard',
        icon: 'LayoutDashboard',
        to: '/dashboard'
      }
    ]
  },
  {
    heading: 'Account',
    items: [
      {
        title: 'Settings',
        icon: 'Settings',
        to: '/settings'
      },
      {
        title: 'Sign In',
        icon: 'LogIn',
        to: '/auth/login'
      }
    ]
  }
];

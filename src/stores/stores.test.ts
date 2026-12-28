import { nextTick } from 'vue';
import { beforeEach, describe, expect, it } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';
import { INITIAL_ROLES } from '@/data';
import { DEFAULT_TENANTS } from '@/sdk';
import { DEFAULT_THEME_CONFIG } from '@/utils/theme';
import { appAbility, useAbilityStore, useNavigationStore, useTenantStore, useThemeStore } from './index';

describe('Pinia stores', () => {
  beforeEach(() => {
    window.localStorage.clear();
    setActivePinia(createPinia());
  });

  describe('useAbilityStore', () => {
    it('evaluates can/cannot with CASL 7 syntax and syncs singleton appAbility', async () => {
      const store = useAbilityStore();

      expect(store.activeRoleId).toBe(INITIAL_ROLES[0].id);
      expect(store.can('view', 'users')).toBe(true);
      expect(store.can('users:delete')).toBe(true);
      expect(store.cannot('delete', 'users')).toBe(false);
      expect(appAbility.can('delete', 'users')).toBe(true);

      store.setPermissions(['users:view', 'invoices:create'], 'Custom Auditor');
      await nextTick();

      expect(store.activeRoleId).toBe('custom');
      expect(store.activeRoleName).toBe('Custom Auditor');
      expect(store.can('view', 'users')).toBe(true);
      expect(store.can('users:view')).toBe(true);
      expect(store.can('delete', 'users')).toBe(false);
      expect(store.cannot('users:delete')).toBe(true);
      expect(store.can('create', 'invoices')).toBe(true);
      expect(appAbility.can('view', 'users')).toBe(true);
      expect(appAbility.can('delete', 'users')).toBe(false);
    });

    it('supports inverted rules like !users:delete via setPermissions', async () => {
      const store = useAbilityStore();

      store.setPermissions(['*', '!users:delete'], 'Restricted Admin');
      await nextTick();

      expect(store.can('view', 'users')).toBe(true);
      expect(store.can('manage', 'invoices')).toBe(true);
      expect(store.can('delete', 'users')).toBe(false);
      expect(store.cannot('users:delete')).toBe(true);
      expect(appAbility.can('delete', 'users')).toBe(false);
      expect(appAbility.can('view', 'audit-logs')).toBe(true);
    });

    it('applies a RoleDefinition matrix via applyRole and updates appAbility', async () => {
      const store = useAbilityStore();
      const restrictedRole = {
        id: 'role-viewer',
        name: 'Viewer',
        badgeVariant: 'info' as const,
        membersCount: 1,
        description: 'Read-only access.',
        permissions: [{ module: 'Users & Teams', view: true, create: false, edit: false, delete: false }]
      };

      store.applyRole(restrictedRole);
      await nextTick();

      expect(store.activeRoleId).toBe(restrictedRole.id);
      expect(store.activeRoleName).toBe(restrictedRole.name);
      expect(store.can('view', 'users')).toBe(true);
      expect(store.can('delete', 'users')).toBe(false);
      expect(appAbility.can('delete', 'users')).toBe(false);
    });
  });

  describe('useNavigationStore', () => {
    it('exposes starter routes in visibleNavGroups and allRoutes', async () => {
      const abilityStore = useAbilityStore();
      const navStore = useNavigationStore();

      abilityStore.setPermissions(['*']);
      await nextTick();

      expect(navStore.allRoutes.some((r) => r.to === '/dashboard')).toBe(true);
      expect(navStore.allRoutes.some((r) => r.to === '/settings')).toBe(true);
      expect(navStore.allRoutes.some((r) => r.to === '/auth/login')).toBe(true);
      expect(navStore.visibleNavGroups.some((g) => g.heading === 'Account')).toBe(true);
    });

    it('toggles expandedGroups and switches locale', () => {
      const navStore = useNavigationStore();

      expect(navStore.expandedGroups.Dashboards).toBe(true);
      navStore.toggleGroup('Dashboards');
      expect(navStore.expandedGroups.Dashboards).toBe(false);
      navStore.toggleGroup('Apps');
      expect(navStore.expandedGroups.Apps).toBe(true);

      const initialLocale = navStore.locale;
      navStore.toggleLocale();
      expect(navStore.locale).toBe(initialLocale === 'id' ? 'en' : 'id');
      navStore.toggleLocale();
      expect(navStore.locale).toBe(initialLocale);
    });
  });

  describe('useThemeStore', () => {
    it('toggles sidebar, cycles color mode, and resets to defaults', () => {
      const store = useThemeStore();

      const initialCollapsed = store.theme.sidebarCollapsed;
      store.toggleSidebar();
      expect(store.theme.sidebarCollapsed).toBe(!initialCollapsed);

      store.theme.mode = 'light';
      store.cycleMode();
      expect(store.theme.mode).toBe('dark');
      store.cycleMode();
      expect(store.theme.mode).toBe('semi-dark');
      store.cycleMode();
      expect(store.theme.mode).toBe('light');

      store.theme.preset = 'emerald';
      store.theme.sidebarCollapsed = true;
      store.resetTheme();
      expect(store.theme.preset).toBe(DEFAULT_THEME_CONFIG.preset);
      expect(store.theme.mode).toBe(DEFAULT_THEME_CONFIG.mode);
      expect(store.theme.sidebarCollapsed).toBe(DEFAULT_THEME_CONFIG.sidebarCollapsed);
    });
  });

  describe('useTenantStore', () => {
    it('switches active tenant and branch, ignoring unknown IDs', () => {
      const store = useTenantStore();
      const secondTenant = DEFAULT_TENANTS[1];
      expect(secondTenant).toBeDefined();

      store.selectTenant(secondTenant.id);
      expect(store.tenant.tenantId).toBe(secondTenant.id);
      expect(store.tenant.tenantName).toBe(secondTenant.name);
      expect(store.tenant.locationId).toBe(secondTenant.branches[0].id);
      expect(store.tenant.locationName).toBe(secondTenant.branches[0].name);

      if (secondTenant.branches.length > 1) {
        const secondBranch = secondTenant.branches[1];
        store.selectBranch(secondBranch.id);
        expect(store.tenant.locationId).toBe(secondBranch.id);
        expect(store.tenant.locationName).toBe(secondBranch.name);
      }

      const prevTenantId = store.tenant.tenantId;
      const prevLocationId = store.tenant.locationId;
      store.selectTenant('non-existent-tenant');
      store.selectBranch('non-existent-branch');
      expect(store.tenant.tenantId).toBe(prevTenantId);
      expect(store.tenant.locationId).toBe(prevLocationId);
    });
  });
});

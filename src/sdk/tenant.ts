import type { TenantContext, TenantOption } from './types';

export const DEFAULT_TENANTS: TenantOption[] = [
  {
    id: '01950000-0000-7000-8000-000000000001',
    name: 'Vexa Labs Inc.',
    plan: 'Enterprise',
    branches: [
      { id: '01950000-0000-7000-8000-000000000101', name: 'San Francisco HQ', code: 'SFO-1' },
      { id: '01950000-0000-7000-8000-000000000102', name: 'New York Office', code: 'NYC-1' },
      { id: '01950000-0000-7000-8000-000000000103', name: 'London Hub', code: 'LDN-1' }
    ]
  },
  {
    id: '01950000-0000-7000-8000-000000000002',
    name: 'Northstar Commerce',
    plan: 'Team',
    branches: [
      { id: '01950000-0000-7000-8000-000000000201', name: 'Berlin Studio', code: 'BER-1' },
      { id: '01950000-0000-7000-8000-000000000202', name: 'Amsterdam Ops', code: 'AMS-1' }
    ]
  },
  {
    id: '01950000-0000-7000-8000-000000000003',
    name: 'Meridian Cloud Systems',
    plan: 'Enterprise',
    branches: [
      { id: '01950000-0000-7000-8000-000000000301', name: 'Tokyo Region', code: 'TYO-1' },
      { id: '01950000-0000-7000-8000-000000000302', name: 'Singapore Edge', code: 'SIN-1' }
    ]
  }
];

export const TENANT_STORAGE_KEY = 'vexa-tenant-context-v2';

export const DEFAULT_TENANT_CONTEXT: TenantContext = {
  tenantId: DEFAULT_TENANTS[0].id,
  tenantName: DEFAULT_TENANTS[0].name,
  locationId: DEFAULT_TENANTS[0].branches[0].id,
  locationName: DEFAULT_TENANTS[0].branches[0].name
};

export function loadTenantContext(): TenantContext {
  if (typeof window === 'undefined') return { ...DEFAULT_TENANT_CONTEXT };
  try {
    const raw = window.localStorage.getItem(TENANT_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_TENANT_CONTEXT };
    return { ...DEFAULT_TENANT_CONTEXT, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_TENANT_CONTEXT };
  }
}

export function saveTenantContext(ctx: TenantContext): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TENANT_STORAGE_KEY, JSON.stringify(ctx));
  } catch {
    // ignore storage errors
  }
}

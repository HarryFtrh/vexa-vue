import type { TenantContext, TenantOption } from './types';

export const DEFAULT_TENANTS: TenantOption[] = [
  {
    id: '01950000-0000-7000-8000-000000000001',
    name: 'Vexa Digital Corp',
    plan: 'Enterprise',
    branches: [
      { id: '01950000-0000-7000-8000-000000000101', name: 'HQ Jakarta Selatan', code: 'JKT-S' },
      { id: '01950000-0000-7000-8000-000000000102', name: 'Cabang Bandung', code: 'BDG-1' },
      { id: '01950000-0000-7000-8000-000000000103', name: 'Cabang Surabaya', code: 'SBY-1' }
    ]
  },
  {
    id: '01950000-0000-7000-8000-000000000002',
    name: 'Nusantara Retail Group',
    plan: 'Team',
    branches: [
      { id: '01950000-0000-7000-8000-000000000201', name: 'Jakarta Pusat', code: 'JKT-P' },
      { id: '01950000-0000-7000-8000-000000000202', name: 'Bali Denpasar', code: 'DPS-1' }
    ]
  },
  {
    id: '01950000-0000-7000-8000-000000000003',
    name: 'Garuda Cloud Systems',
    plan: 'Enterprise',
    branches: [
      { id: '01950000-0000-7000-8000-000000000301', name: 'SCBD Data Center', code: 'SCBD' },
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

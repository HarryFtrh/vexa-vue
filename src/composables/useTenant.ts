import { useTenantStore } from '@/stores/tenant';

export function useTenant() {
  const store = useTenantStore();

  return {
    tenant: store.tenant,
    tenants: store.tenants,
    selectTenant: store.selectTenant,
    selectBranch: store.selectBranch
  };
}

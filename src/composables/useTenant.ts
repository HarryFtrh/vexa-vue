import { reactive, watch } from 'vue';
import { DEFAULT_TENANTS, loadTenantContext, saveTenantContext, type TenantContext } from '@vexa/sdk';

const state = reactive<TenantContext>(loadTenantContext());

watch(
  state,
  (val) => {
    saveTenantContext(val);
  },
  { deep: true }
);

export function useTenant() {
  const selectTenant = (tenantId: string) => {
    const found = DEFAULT_TENANTS.find((t) => t.id === tenantId);
    if (!found) return;
    state.tenantId = found.id;
    state.tenantName = found.name;
    state.locationId = found.branches[0].id;
    state.locationName = found.branches[0].name;
  };

  const selectBranch = (locationId: string) => {
    const tenant = DEFAULT_TENANTS.find((t) => t.id === state.tenantId);
    const branch = tenant?.branches.find((b) => b.id === locationId);
    if (!branch) return;
    state.locationId = branch.id;
    state.locationName = branch.name;
  };

  return {
    tenant: state,
    tenants: DEFAULT_TENANTS,
    selectTenant,
    selectBranch
  };
}

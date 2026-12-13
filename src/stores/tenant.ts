import { reactive, watch } from 'vue';
import { defineStore } from 'pinia';
import { DEFAULT_TENANTS, loadTenantContext, saveTenantContext, type TenantContext } from '@/sdk';

export const useTenantStore = defineStore(
  'tenant',
  () => {
    const tenant = reactive<TenantContext>(loadTenantContext());

    watch(
      tenant,
      (val) => {
        saveTenantContext(val);
      },
      { deep: true }
    );

    const selectTenant = (tenantId: string) => {
      const found = DEFAULT_TENANTS.find((t) => t.id === tenantId);
      if (!found) return;
      tenant.tenantId = found.id;
      tenant.tenantName = found.name;
      tenant.locationId = found.branches[0].id;
      tenant.locationName = found.branches[0].name;
    };

    const selectBranch = (locationId: string) => {
      const found = DEFAULT_TENANTS.find((t) => t.id === tenant.tenantId);
      const branch = found?.branches.find((b) => b.id === locationId);
      if (!branch) return;
      tenant.locationId = branch.id;
      tenant.locationName = branch.name;
    };

    return {
      tenant,
      tenants: DEFAULT_TENANTS,
      selectTenant,
      selectBranch
    };
  },
  {
    persist: {
      key: 'vexa-tenant-store-v1',
      pick: ['tenant']
    }
  }
);

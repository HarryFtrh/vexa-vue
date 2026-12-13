import { storeToRefs } from 'pinia';
import { appAbility, useAbilityStore } from '@/stores/ability';

export { appAbility };

export function useAbility() {
  const store = useAbilityStore();
  const { activeRoleId, activeRoleName, permissions } = storeToRefs(store);

  return {
    casl: store.casl,
    activeRoleId,
    activeRoleName,
    permissions,
    can: store.can,
    cannot: store.cannot,
    applyRole: store.applyRole,
    setPermissions: store.setPermissions
  };
}

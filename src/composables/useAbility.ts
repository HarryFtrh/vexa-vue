import { ref } from 'vue';
import { INITIAL_ROLES, type RoleDefinition } from '@/data';
import { createAbility, createCaslAbility, permissionsFromRole } from '@/sdk';

const STORAGE_KEY = 'vexa-active-role-v1';

const defaultRole = INITIAL_ROLES[0];
const savedRoleId = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
const initialRole = INITIAL_ROLES.find((r) => r.id === savedRoleId) ?? defaultRole;

const activeRoleId = ref(initialRole.id);
const activeRoleName = ref(initialRole.name);
const permissions = ref<string[]>(permissionsFromRole(initialRole));

/** Singleton `@casl/ability` instance registered with `@casl/vue`'s `abilitiesPlugin`. */
export const appAbility = createCaslAbility(permissions.value);
const abilityEngine = createAbility(permissions.value, appAbility);

export function useAbility() {
  const can = (actionOrPerm: string, subject?: string) => {
    void permissions.value;
    return abilityEngine.can(actionOrPerm, subject);
  };
  const cannot = (actionOrPerm: string, subject?: string) => {
    void permissions.value;
    return abilityEngine.cannot(actionOrPerm, subject);
  };

  const applyRole = (role: RoleDefinition) => {
    activeRoleId.value = role.id;
    activeRoleName.value = role.name;
    const next = permissionsFromRole(role);
    permissions.value = next;
    abilityEngine.update(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, role.id);
    }
  };

  const setPermissions = (perms: string[], roleName?: string) => {
    activeRoleId.value = 'custom';
    if (roleName) activeRoleName.value = roleName;
    const next = perms.length > 0 ? perms : ['*'];
    permissions.value = next;
    abilityEngine.update(next);
  };

  return {
    casl: appAbility,
    activeRoleId,
    activeRoleName,
    can,
    cannot,
    applyRole,
    setPermissions
  };
}

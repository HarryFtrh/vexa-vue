import { computed, ref } from 'vue';
import { INITIAL_ROLES, type RoleDefinition } from '@vexa/mock-data';
import { createAbility, permissionsFromRole } from '@vexa/sdk';

const STORAGE_KEY = 'vexa-active-role-v1';

const defaultRole = INITIAL_ROLES[0];
const savedRoleId = typeof window !== 'undefined' ? window.localStorage.getItem(STORAGE_KEY) : null;
const initialRole = INITIAL_ROLES.find((r) => r.id === savedRoleId) ?? defaultRole;

const activeRoleId = ref(initialRole.id);
const activeRoleName = ref(initialRole.name);
const permissions = ref<string[]>(permissionsFromRole(initialRole));

const ability = computed(() => createAbility(permissions.value));

export function useAbility() {
  const can = (actionOrPerm: string, subject?: string) => ability.value.can(actionOrPerm, subject);
  const cannot = (actionOrPerm: string, subject?: string) => ability.value.cannot(actionOrPerm, subject);

  const applyRole = (role: RoleDefinition) => {
    activeRoleId.value = role.id;
    activeRoleName.value = role.name;
    permissions.value = permissionsFromRole(role);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, role.id);
    }
  };

  const setPermissions = (perms: string[], roleName?: string) => {
    activeRoleId.value = 'custom';
    if (roleName) activeRoleName.value = roleName;
    permissions.value = perms.length > 0 ? perms : ['*'];
  };

  return {
    activeRoleId,
    activeRoleName,
    can,
    cannot,
    applyRole,
    setPermissions
  };
}

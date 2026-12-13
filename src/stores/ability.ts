import { ref, watch } from 'vue';
import { defineStore } from 'pinia';
import { INITIAL_ROLES, type RoleDefinition } from '@/data';
import { createAbility, createCaslAbility, permissionsFromRole } from '@/sdk';

const defaultRole = INITIAL_ROLES[0];
const initialPermissions = permissionsFromRole(defaultRole);

/** Singleton `@casl/ability` 7 instance registered with `@casl/vue` 3 `abilitiesPlugin`. */
export const appAbility = createCaslAbility(initialPermissions);
const abilityEngine = createAbility(initialPermissions, appAbility);

export const useAbilityStore = defineStore(
  'ability',
  () => {
    const activeRoleId = ref(defaultRole.id);
    const activeRoleName = ref(defaultRole.name);
    const permissions = ref<string[]>([...initialPermissions]);

    // Keep singleton CASL MongoAbility synced whenever Pinia hydrates or mutates `permissions`
    watch(
      permissions,
      (next) => {
        abilityEngine.update(next);
      },
      { immediate: true, deep: true }
    );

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
      permissions.value = permissionsFromRole(role);
    };

    const setPermissions = (perms: string[], roleName?: string) => {
      activeRoleId.value = 'custom';
      if (roleName) activeRoleName.value = roleName;
      permissions.value = perms.length > 0 ? [...perms] : ['*'];
    };

    return {
      activeRoleId,
      activeRoleName,
      permissions,
      casl: appAbility,
      can,
      cannot,
      applyRole,
      setPermissions
    };
  },
  {
    persist: {
      key: 'vexa-ability-v1',
      pick: ['activeRoleId', 'activeRoleName', 'permissions']
    }
  }
);

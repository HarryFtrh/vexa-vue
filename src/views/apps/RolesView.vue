<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import type { PermissionSet, RoleDefinition } from '@/data';
import { vexaClient } from '@/sdk/instance';
import { useTenant } from '@/composables/useTenant';
import { useAbility } from '@/composables/useAbility';
import { toast } from '@/composables/useToast';
import { VBadge, VPageHeader } from '@/components/ui';
import { ShieldCheck, Users, KeyRound, Check } from '@lucide/vue';

const { tenant } = useTenant();
const { activeRoleId, activeRoleName, applyRole } = useAbility();

const roles = ref<RoleDefinition[]>([]);
const selectedRoleId = ref('role-admin');
const loading = ref(false);

const permKeys: Array<'view' | 'create' | 'edit' | 'delete'> = ['view', 'create', 'edit', 'delete'];

const selectedRole = computed(
  () => roles.value.find((r) => r.id === selectedRoleId.value) ?? roles.value[0] ?? null
);

const loadRoles = async () => {
  loading.value = true;
  try {
    const res = await vexaClient.roles.list();
    roles.value = res.data;
    if (res.data.length > 0 && !res.data.some((r) => r.id === selectedRoleId.value)) {
      selectedRoleId.value = res.data[0].id;
    }
  } finally {
    loading.value = false;
  }
};

const handleToggle = async (
  roleId: string,
  row: PermissionSet,
  perm: 'view' | 'create' | 'edit' | 'delete'
) => {
  try {
    const res = await vexaClient.roles.togglePermission(roleId, row.module, perm);
    roles.value = roles.value.map((r) => (r.id === roleId ? res.data : r));
    if (roleId === activeRoleId.value) {
      applyRole(res.data);
    }
    const updatedRow = res.data.permissions.find((p) => p.module === row.module);
    const enabled = updatedRow ? updatedRow[perm] : !row[perm];
    toast.success('RBAC policy updated', {
      description: `${res.data.name} · ${row.module} [${perm.toUpperCase()}] → ${enabled ? 'Allowed' : 'Denied'}`
    });
  } catch {
    toast.error('Failed to update role permission');
  }
};

onMounted(loadRoles);
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Roles & Permissions (RBAC)"
      :subtitle="`Role-based access control matrix for ${tenant.tenantName}`"
    >
      <template #actions>
        <VBadge :variant="vexaClient.mode === 'live' ? 'success' : 'neutral'">
          SDK: {{ vexaClient.mode === 'live' ? 'Live API' : 'Mock Mode' }}
        </VBadge>
      </template>
    </VPageHeader>

    <!-- Role Cards -->
    <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <button
        v-for="role in roles"
        :key="role.id"
        type="button"
        class="vexa-card cursor-pointer p-5 text-left transition-all"
        :style="
          selectedRole?.id === role.id
            ? 'border-color: var(--primary); box-shadow: 0 0 0 1px var(--primary)'
            : ''
        "
        @click="selectedRoleId = role.id"
      >
        <div class="flex items-center justify-between gap-2">
          <VBadge :variant="role.badgeVariant">{{ role.name }}</VBadge>
          <span class="font-mono-num text-muted inline-flex items-center gap-1 text-xs">
            <Users :size="13" /> {{ role.membersCount }}
          </span>
        </div>
        <p class="text-foreground mt-3 text-sm font-semibold">{{ role.name }}</p>
        <p class="text-secondary mt-1 line-clamp-3 text-xs leading-relaxed">
          {{ role.description }}
        </p>
      </button>
    </div>

    <!-- Interactive Permission Matrix -->
    <div v-if="selectedRole" class="vexa-card overflow-hidden">
      <div class="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div class="flex items-center gap-2.5">
          <div class="bg-primary-soft text-primary flex h-9 w-9 items-center justify-center rounded-lg">
            <KeyRound :size="18" />
          </div>
          <div>
            <div class="flex items-center gap-2">
              <h2 class="text-sm font-semibold">Permission Matrix — {{ selectedRole.name }}</h2>
              <VBadge :variant="selectedRole.badgeVariant">{{ selectedRole.membersCount }} members</VBadge>
            </div>
            <p class="text-muted mt-0.5 text-xs">
              Click any capability cell to toggle live authorization rules for this role.
            </p>
          </div>
        </div>
        <div class="text-secondary flex flex-wrap items-center gap-2 text-xs">
          <button
            v-if="selectedRole.id !== activeRoleId"
            type="button"
            class="vexa-btn-primary cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold"
            @click="
              applyRole(selectedRole);
              toast.info(`Previewing UI as ${selectedRole.name}`, {
                description: 'Sidebar menus, route guards, and action buttons updated live.'
              });
            "
          >
            Preview as {{ selectedRole.name }}
          </button>
          <span v-else class="text-success inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck :size="15" /> Active ACL Role ({{ activeRoleName }})
          </span>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="bg-subtle text-muted text-xs uppercase">
            <tr>
              <th class="px-5 py-3 font-semibold">Module / Resource</th>
              <th v-for="perm in permKeys" :key="perm" class="px-5 py-3 text-center font-semibold">
                {{ perm }}
              </th>
            </tr>
          </thead>
          <tbody class="border-border divide-y">
            <tr
              v-for="row in selectedRole.permissions"
              :key="row.module"
              class="transition-colors hover:opacity-95"
            >
              <td class="text-foreground px-5 py-3.5 font-medium">
                {{ row.module }}
              </td>
              <td v-for="perm in permKeys" :key="perm" class="px-5 py-3.5 text-center">
                <button
                  type="button"
                  role="switch"
                  :aria-checked="row[perm]"
                  :aria-label="`${row.module} ${perm}`"
                  class="inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-md border transition-colors"
                  :style="
                    row[perm]
                      ? 'background: var(--primary); border-color: var(--primary); color: var(--primary-foreground)'
                      : 'background: var(--bg-subtle); border-color: var(--border-color); color: transparent'
                  "
                  @click="handleToggle(selectedRole.id, row, perm)"
                >
                  <Check :size="14" />
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

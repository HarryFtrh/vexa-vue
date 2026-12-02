<script setup lang="ts">
import type { UserRecord } from '@/data';
import { VAvatar, VBadge, VButton, VDrawer } from '@/components/ui';
import { Calendar, Crown, Feather, Globe, Mail, PenTool, Shield, User, Wrench } from '@lucide/vue';

defineProps<{
  open: boolean;
  user: UserRecord | null;
}>();

const emit = defineEmits<{
  'update:open': [val: boolean];
  setStatus: [status: UserRecord['status']];
  copyEmail: [user: UserRecord];
}>();

const roleIcon = (role: UserRecord['role']) => {
  if (role === 'Admin') return Shield;
  if (role === 'Editor') return PenTool;
  if (role === 'Author') return Feather;
  if (role === 'Maintainer') return Wrench;
  return User;
};

const roleAccent = (role: UserRecord['role']) => {
  if (role === 'Admin') return 'var(--primary)';
  if (role === 'Editor') return 'var(--info)';
  if (role === 'Author') return 'var(--warning)';
  if (role === 'Maintainer') return 'var(--success)';
  return 'var(--text-muted)';
};

const statusOptions: UserRecord['status'][] = ['Active', 'Pending', 'Inactive'];
</script>

<template>
  <VDrawer
    :open="open"
    :title="user?.name ?? 'Member Details'"
    description="Quick-inspect row details and live status controls."
    @update:open="emit('update:open', $event)"
  >
    <div v-if="user" class="space-y-5">
      <div
        class="flex items-center gap-3.5 rounded-xl border p-4"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
      >
        <VAvatar :initials="user.initials" :color="user.avatarBg" size="lg" />
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <p class="truncate text-sm font-semibold">{{ user.name }}</p>
            <VBadge
              :variant="
                user.status === 'Active' ? 'success' : user.status === 'Pending' ? 'warning' : 'neutral'
              "
              dot
            >
              {{ user.status }}
            </VBadge>
          </div>
          <p class="mt-0.5 truncate text-xs" style="color: var(--text-muted)">{{ user.email }}</p>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-3 text-xs">
        <div
          class="rounded-xl border p-3"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <p class="text-[10.5px] uppercase" style="color: var(--text-muted)">Role</p>
          <p class="mt-1 flex items-center gap-1.5 font-semibold">
            <component :is="roleIcon(user.role)" :size="13" :style="{ color: roleAccent(user.role) }" />
            {{ user.role }}
          </p>
        </div>
        <div
          class="rounded-xl border p-3"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <p class="text-[10.5px] uppercase" style="color: var(--text-muted)">Subscription</p>
          <p class="mt-1 flex items-center gap-1.5 font-semibold">
            <Crown v-if="user.plan === 'Enterprise'" :size="13" style="color: var(--warning)" />
            {{ user.plan }}
          </p>
        </div>
        <div
          class="rounded-xl border p-3"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <p class="text-[10.5px] uppercase" style="color: var(--text-muted)">Region</p>
          <p class="mt-1 flex items-center gap-1.5 font-medium">
            <Globe :size="13" style="color: var(--text-muted)" />
            {{ user.country }}
          </p>
        </div>
        <div
          class="rounded-xl border p-3"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <p class="text-[10.5px] uppercase" style="color: var(--text-muted)">Joined Date</p>
          <p class="font-mono-num mt-1 flex items-center gap-1.5 font-medium">
            <Calendar :size="13" style="color: var(--text-muted)" />
            {{ user.joinedAt }}
          </p>
        </div>
      </div>

      <div class="space-y-2">
        <p class="text-[11px] font-semibold uppercase" style="color: var(--text-muted)">
          Quick Status Override
        </p>
        <div class="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            v-for="st in statusOptions"
            :key="st"
            type="button"
            class="vexa-btn-press cursor-pointer rounded-lg border px-2.5 py-2 text-xs font-medium transition"
            :style="
              user.status === st
                ? {
                    borderColor: 'var(--primary)',
                    backgroundColor: 'var(--primary-soft)',
                    color: 'var(--primary)'
                  }
                : {
                    borderColor: 'var(--border-color)',
                    backgroundColor: 'var(--bg-card)',
                    color: 'var(--text-secondary)'
                  }
            "
            @click="emit('setStatus', st)"
          >
            {{ st }}
          </button>
        </div>
      </div>
    </div>

    <template #footer>
      <VButton v-if="user" variant="secondary" size="sm" @click="emit('copyEmail', user)">
        <Mail :size="13" /> Copy Email
      </VButton>
      <VButton size="sm" @click="emit('update:open', false)">Done</VButton>
    </template>
  </VDrawer>
</template>

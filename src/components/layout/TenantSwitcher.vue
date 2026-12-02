<script setup lang="ts">
import { computed, ref } from 'vue';
import { useTenant } from '@/composables/useTenant';
import { useTheme } from '@/composables/useTheme';
import { vexaClient } from '@/sdk/instance';
import VBadge from '@/components/ui/primitives/VBadge.vue';
import { Building2, ChevronDown } from '@lucide/vue';

withDefaults(
  defineProps<{
    variant?: 'sidebar' | 'topbar';
    collapsed?: boolean;
  }>(),
  { variant: 'sidebar', collapsed: false }
);

const { theme } = useTheme();
const { tenant, tenants, selectTenant, selectBranch } = useTenant();
const open = ref(false);
const currentTenantObj = computed(() => tenants.find((t) => t.id === tenant.tenantId) ?? tenants[0]);
</script>

<template>
  <div
    class="relative"
    :class="variant === 'sidebar' ? 'shrink-0 border-b px-2.5 py-2.5' : ''"
    :style="variant === 'sidebar' ? { borderColor: 'var(--sidebar-border)' } : {}"
  >
    <!-- Sidebar Trigger -->
    <button
      type="button"
      v-if="variant === 'sidebar'"
      class="flex w-full cursor-pointer items-center rounded-lg border transition hover:opacity-90"
      :class="collapsed ? 'h-9 justify-center px-0' : 'justify-between gap-2 px-2.5 py-2 text-left'"
      style="border-color: var(--sidebar-border); background-color: var(--sidebar-hover)"
      :title="`${tenant.tenantName} / ${tenant.locationName} (X-Tenant-Id / X-Location-Id)`"
      @click="open = !open"
    >
      <span class="flex min-w-0 items-center gap-2.5">
        <span
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
          style="background-color: var(--primary-soft); color: var(--primary)"
        >
          <Building2 :size="14" :stroke-width="1.75" />
        </span>
        <span v-if="!collapsed" class="min-w-0 flex-1">
          <span class="block truncate text-xs leading-tight font-semibold" style="color: var(--sidebar-text)">
            {{ tenant.tenantName }}
          </span>
          <span class="mt-0.5 block truncate text-[11px] leading-tight" style="color: var(--sidebar-muted)">
            {{ tenant.locationName }}
          </span>
        </span>
      </span>
      <ChevronDown
        v-if="!collapsed"
        :size="13"
        class="shrink-0 transition-transform duration-150"
        :class="open ? 'rotate-180' : ''"
        style="color: var(--sidebar-muted)"
      />
    </button>

    <!-- Horizontal Topbar Fallback Trigger -->
    <button
      type="button"
      v-else
      class="flex cursor-pointer items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition hover:opacity-85"
      style="border-color: var(--border-color); background-color: var(--bg-card)"
      title="Switch Organization & Branch (X-Tenant-Id / X-Location-Id)"
      @click="open = !open"
    >
      <Building2 :size="13" :stroke-width="1.75" style="color: var(--primary)" />
      <span class="hidden max-w-[130px] truncate font-semibold md:inline">{{ tenant.tenantName }}</span>
      <span class="hidden text-[11px] xl:inline" style="color: var(--text-muted)"
        >/ {{ tenant.locationName }}</span
      >
      <ChevronDown :size="12" style="color: var(--text-muted)" />
    </button>

    <!-- Click-outside Backdrop -->
    <div v-if="open" class="fixed inset-0 z-40" @click="open = false" />

    <!-- Shared Tenant & Branch Popover -->
    <div
      v-if="open"
      class="vexa-modal-in absolute z-50 w-64 space-y-2 rounded-lg p-2"
      :class="
        variant === 'topbar'
          ? 'right-0 mt-2'
          : collapsed
            ? theme.direction === 'rtl'
              ? 'top-2 right-full mr-2'
              : 'top-2 left-full ml-2'
            : 'top-full left-2.5 mt-1.5'
      "
      style="
        background-color: var(--bg-card);
        border: 1px solid var(--border-color);
        box-shadow: var(--shadow-dropdown);
        color: var(--text-primary);
      "
    >
      <div
        class="flex items-center justify-between border-b px-2 py-1"
        style="border-color: var(--border-color)"
      >
        <span class="text-[10px] font-semibold tracking-wider uppercase" style="color: var(--text-muted)"
          >Tenant &amp; Branch (RLS)</span
        >
        <VBadge :variant="vexaClient.mode === 'live' ? 'success' : 'neutral'">{{
          vexaClient.mode === 'live' ? 'Live API' : 'Mock SDK'
        }}</VBadge>
      </div>
      <div class="space-y-1">
        <p class="px-2 text-[10px] font-semibold uppercase" style="color: var(--text-muted)">Organization</p>
        <button
          type="button"
          v-for="t in tenants"
          :key="t.id"
          class="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition"
          :style="
            tenant.tenantId === t.id
              ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600 }
              : {}
          "
          @click="selectTenant(t.id)"
        >
          <span class="truncate">{{ t.name }}</span>
          <span class="font-mono text-[10px] opacity-70">{{ t.plan }}</span>
        </button>
      </div>
      <div class="space-y-1 border-t pt-2" style="border-color: var(--border-color)">
        <p class="px-2 text-[10px] font-semibold uppercase" style="color: var(--text-muted)">
          Branch / Location
        </p>
        <button
          type="button"
          v-for="b in currentTenantObj.branches"
          :key="b.id"
          class="flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition"
          :style="
            tenant.locationId === b.id
              ? { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)', fontWeight: 600 }
              : { color: 'var(--text-secondary)' }
          "
          @click="
            selectBranch(b.id);
            open = false;
          "
        >
          <span class="truncate">{{ b.name }}</span>
          <span class="font-mono text-[10px]" style="color: var(--text-muted)">{{ b.code }}</span>
        </button>
      </div>
      <div
        class="rounded-md px-2.5 py-1.5 font-mono text-[10px]"
        style="background: var(--bg-subtle); color: var(--text-muted)"
      >
        X-Tenant-Id: {{ tenant.tenantId }}<br />
        X-Location-Id: {{ tenant.locationId }}
      </div>
    </div>
  </div>
</template>

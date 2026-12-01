<script setup lang="ts">
import { useRouter } from 'vue-router';
import type { NavGroup } from '@vexa/mock-data';
import { useTheme } from '@/composables/useTheme';
import Icon from '@/components/Icon.vue';
import TenantSwitcher from '@/components/layout/TenantSwitcher.vue';
import { ChevronRight, Command, PanelLeftClose, PanelLeftOpen } from '@lucide/vue';

defineProps<{
  groups: NavGroup[];
  currentPath: string;
  expandedGroups: Record<string, boolean>;
  mobileOpen: boolean;
}>();

const emit = defineEmits<{
  toggleGroup: [title: string];
  closeMobile: [];
}>();

const router = useRouter();
const { theme, toggleSidebar } = useTheme();
const prefetched = new Set<string>();

const prefetchRoute = (to?: string) => {
  if (!to || prefetched.has(to)) return;
  prefetched.add(to);
  for (const record of router.resolve(to).matched) {
    const loader = record.components?.default;
    if (typeof loader === 'function') {
      void (loader as () => Promise<unknown>)();
    }
  }
};

const isRouteActive = (path: string, to?: string) => (to ? path === to : false);
const isGroupActive = (path: string, children?: Array<{ to: string }>) =>
  children ? children.some((c) => path === c.to) : false;
</script>

<template>
  <aside
    class="fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-200 lg:sticky lg:top-0 lg:h-screen"
    :class="mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'"
    :style="{
      width: theme.sidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)',
      backgroundColor: 'var(--sidebar-bg)',
      color: 'var(--sidebar-text)',
      borderRight: theme.direction === 'ltr' ? '1px solid var(--sidebar-border)' : 'none',
      borderLeft: theme.direction === 'rtl' ? '1px solid var(--sidebar-border)' : 'none'
    }"
  >
    <!-- Workspace Header -->
    <div
      class="flex h-14 shrink-0 items-center justify-between border-b px-3.5"
      style="border-color: var(--sidebar-border)"
    >
      <router-link to="/dashboards/analytics" class="flex items-center gap-2.5 overflow-hidden">
        <div
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-bold"
          style="
            background: var(--primary-gradient);
            color: var(--primary-foreground);
            box-shadow: var(--shadow-primary);
          "
        >
          <Command :size="14" />
        </div>
        <div v-if="!theme.sidebarCollapsed" class="flex items-center gap-2 truncate">
          <span class="text-sm font-bold tracking-tight">Vexa</span>
          <span
            class="rounded border px-1.5 py-0.5 font-mono text-[10px] font-medium"
            style="border-color: var(--sidebar-border); color: var(--sidebar-muted)"
          >
            VUE
          </span>
        </div>
      </router-link>
      <button
        type="button"
        class="hidden h-7 w-7 cursor-pointer items-center justify-center rounded-md transition hover:opacity-80 lg:flex"
        style="color: var(--sidebar-muted)"
        :title="theme.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        @click="toggleSidebar"
      >
        <PanelLeftOpen v-if="theme.sidebarCollapsed" :size="15" />
        <PanelLeftClose v-else :size="15" />
      </button>
    </div>

    <TenantSwitcher variant="sidebar" :collapsed="theme.sidebarCollapsed" />

    <!-- Collapsible Tree Navigation -->
    <nav class="flex-1 space-y-4 overflow-y-auto px-2.5 py-3">
      <div v-for="(group, gIdx) in groups" :key="gIdx" class="space-y-0.5">
        <div
          v-if="group.heading && !theme.sidebarCollapsed"
          class="px-2.5 pt-2 pb-1 text-[10px] font-semibold tracking-widest uppercase"
          style="color: var(--sidebar-muted)"
        >
          {{ group.heading }}
        </div>
        <div
          v-else-if="group.heading && theme.sidebarCollapsed"
          class="my-2 border-t"
          style="border-color: var(--sidebar-border)"
        />

        <template v-for="item in group.items" :key="item.title">
          <div v-if="item.children">
            <button
              type="button"
              class="vexa-nav-item flex w-full cursor-pointer items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium"
              :style="
                isGroupActive(currentPath, item.children)
                  ? { backgroundColor: 'var(--sidebar-hover)', color: 'var(--sidebar-text)' }
                  : { color: 'var(--sidebar-muted)' }
              "
              @click="emit('toggleGroup', item.title)"
            >
              <span class="flex items-center gap-2.5 overflow-hidden">
                <Icon :name="item.icon" :size="16" />
                <span v-if="!theme.sidebarCollapsed" class="truncate">{{ item.title }}</span>
              </span>
              <span v-if="!theme.sidebarCollapsed" class="flex items-center gap-1.5">
                <ChevronRight
                  :size="13"
                  class="transition-transform duration-200"
                  :class="expandedGroups[item.title] ? 'rotate-90' : ''"
                />
              </span>
            </button>
            <div
              v-if="!theme.sidebarCollapsed"
              class="vexa-nav-accordion"
              :data-open="expandedGroups[item.title] ? 'true' : 'false'"
            >
              <div>
                <div class="vexa-nav-tree">
                  <div
                    v-for="child in item.children"
                    :key="child.to"
                    class="vexa-nav-branch py-[1.5px]"
                    :data-active="isRouteActive(currentPath, child.to) ? 'true' : 'false'"
                  >
                    <router-link
                      :to="child.to"
                      class="vexa-nav-item relative flex items-center gap-2 rounded-md px-2.5 py-1.5 text-[13px]"
                      :class="isRouteActive(currentPath, child.to) ? 'vexa-nav-active' : ''"
                      :style="
                        !isRouteActive(currentPath, child.to) ? { color: 'var(--sidebar-muted)' } : undefined
                      "
                      @mouseenter="prefetchRoute(child.to)"
                      @focus="prefetchRoute(child.to)"
                      @click="emit('closeMobile')"
                    >
                      <Icon :name="child.icon ?? 'Circle'" :size="14" />
                      <span class="truncate">{{ child.title }}</span>
                    </router-link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <router-link
            v-else-if="item.to"
            :to="item.to"
            class="vexa-nav-item relative flex items-center justify-between rounded-md px-2.5 py-1.5 text-[13px] font-medium"
            :class="isRouteActive(currentPath, item.to) ? 'vexa-nav-active' : ''"
            :style="!isRouteActive(currentPath, item.to) ? { color: 'var(--sidebar-muted)' } : undefined"
            :title="theme.sidebarCollapsed ? item.title : undefined"
            @mouseenter="prefetchRoute(item.to)"
            @focus="prefetchRoute(item.to)"
            @click="emit('closeMobile')"
          >
            <span
              v-if="isRouteActive(currentPath, item.to)"
              class="vexa-nav-indicator absolute top-1.5 bottom-1.5 left-0 w-[3px] rounded-full"
            />
            <span class="flex items-center gap-2.5 overflow-hidden">
              <Icon :name="item.icon" :size="16" />
              <span v-if="!theme.sidebarCollapsed" class="truncate">{{ item.title }}</span>
            </span>
          </router-link>
        </template>
      </div>
    </nav>

    <div
      v-if="!theme.sidebarCollapsed"
      class="flex items-center justify-between border-t px-4 py-2.5 text-[11px]"
      style="border-color: var(--sidebar-border); color: var(--sidebar-muted)"
    >
      <span>Vexa Workspace</span>
      <span class="font-mono text-[10px]">v2.0</span>
    </div>
  </aside>
</template>

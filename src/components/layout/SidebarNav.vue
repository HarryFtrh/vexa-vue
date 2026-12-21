<script setup lang="ts">
import { useRouter } from 'vue-router';
import type { NavGroup } from '@/data';
import { useAbilityStore, useThemeStore } from '@/stores';
import Icon from '@/components/Icon.vue';
import TenantSwitcher from '@/components/layout/TenantSwitcher.vue';
import { ChevronRight, Command, PanelLeftClose, PanelLeftOpen, Settings } from '@lucide/vue';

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
const { theme, toggleSidebar } = useThemeStore();
const abilityStore = useAbilityStore();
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
    data-vexa-shell-sidebar
    class="bg-sidebar text-sidebar-text border-sidebar-border fixed inset-y-0 left-0 z-50 flex flex-col transition-all duration-200 lg:sticky lg:top-0 lg:h-screen"
    :class="[
      mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
      theme.direction === 'rtl' ? 'border-l' : 'border-r'
    ]"
    :style="{
      width: theme.sidebarCollapsed ? 'var(--sidebar-collapsed-width)' : 'var(--sidebar-width)'
    }"
  >
    <!-- Workspace Header -->
    <div
      class="border-sidebar-border flex h-16 shrink-0 items-center border-b"
      :class="theme.sidebarCollapsed ? 'justify-center gap-0.5 px-1' : 'justify-between px-4'"
    >
      <router-link
        to="/dashboards/analytics"
        class="flex items-center gap-2.5 overflow-hidden"
        :title="theme.sidebarCollapsed ? 'Vexa' : undefined"
      >
        <div
          class="text-primary-foreground shadow-brand bg-primary-gradient flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold"
        >
          <Command :size="16" />
        </div>
        <div v-if="!theme.sidebarCollapsed" class="flex items-center gap-2 truncate">
          <span class="text-[15px] font-bold tracking-tight">Vexa</span>
          <span
            class="border-sidebar-border bg-sidebar-hover text-sidebar-muted rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider"
          >
            VUE
          </span>
        </div>
      </router-link>
      <button
        type="button"
        class="text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-text hidden shrink-0 cursor-pointer items-center justify-center rounded-full transition lg:flex"
        :class="theme.sidebarCollapsed ? 'h-6 w-6' : 'h-7 w-7'"
        :title="theme.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        :aria-label="theme.sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'"
        @click="toggleSidebar"
      >
        <PanelLeftOpen v-if="theme.sidebarCollapsed" :size="15" />
        <PanelLeftClose v-else :size="15" />
      </button>
    </div>

    <TenantSwitcher variant="sidebar" :collapsed="theme.sidebarCollapsed" />

    <!-- Collapsible Tree Navigation -->
    <nav class="vexa-sidebar-scroll flex-1 space-y-4 overflow-y-auto overscroll-contain px-3 py-3.5">
      <div v-for="(group, gIdx) in groups" :key="gIdx" class="space-y-1">
        <div v-if="group.heading && !theme.sidebarCollapsed" class="flex items-center gap-2 px-3 pt-3 pb-1.5">
          <span class="text-sidebar-muted/75 text-[10px] font-semibold tracking-[0.12em] uppercase">
            {{ group.heading }}
          </span>
          <span class="bg-sidebar-border/70 h-px flex-1" aria-hidden="true" />
        </div>
        <div
          v-else-if="group.heading && theme.sidebarCollapsed"
          class="border-sidebar-border mx-1 my-2 border-t"
        />

        <template v-for="item in group.items" :key="item.title">
          <div v-if="item.children">
            <button
              type="button"
              class="vexa-nav-item flex w-full cursor-pointer items-center rounded-lg py-2 text-[13px] font-medium"
              :class="[
                theme.sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-3',
                isGroupActive(currentPath, item.children)
                  ? 'bg-sidebar-hover text-sidebar-text'
                  : 'text-sidebar-muted'
              ]"
              :title="theme.sidebarCollapsed ? item.title : undefined"
              @click="emit('toggleGroup', item.title)"
            >
              <span class="flex items-center gap-3 overflow-hidden">
                <Icon :name="item.icon" :size="18" />
                <span v-if="!theme.sidebarCollapsed" class="truncate">{{ item.title }}</span>
              </span>
              <span v-if="!theme.sidebarCollapsed" class="flex items-center gap-1.5">
                <ChevronRight
                  :size="14"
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
                    class="vexa-nav-branch py-0.5"
                    :data-active="isRouteActive(currentPath, child.to) ? 'true' : 'false'"
                  >
                    <router-link
                      :to="child.to"
                      class="vexa-nav-item relative flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px]"
                      :class="isRouteActive(currentPath, child.to) ? 'vexa-nav-active' : 'text-sidebar-muted'"
                      @mouseenter="prefetchRoute(child.to)"
                      @focus="prefetchRoute(child.to)"
                      @click="emit('closeMobile')"
                    >
                      <Icon :name="child.icon ?? 'Circle'" :size="15" />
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
            class="vexa-nav-item relative flex items-center rounded-lg py-2 text-[13px] font-medium"
            :class="[
              theme.sidebarCollapsed ? 'justify-center px-0' : 'justify-between px-3',
              isRouteActive(currentPath, item.to) ? 'vexa-nav-active' : 'text-sidebar-muted'
            ]"
            :title="theme.sidebarCollapsed ? item.title : undefined"
            @mouseenter="prefetchRoute(item.to)"
            @focus="prefetchRoute(item.to)"
            @click="emit('closeMobile')"
          >
            <span
              v-if="isRouteActive(currentPath, item.to)"
              class="vexa-nav-indicator absolute start-0 top-1.5 bottom-1.5 w-[3px] rounded-full"
            />
            <span class="flex items-center gap-3 overflow-hidden">
              <Icon :name="item.icon" :size="18" />
              <span v-if="!theme.sidebarCollapsed" class="truncate">{{ item.title }}</span>
            </span>
          </router-link>
        </template>
      </div>
    </nav>

    <!-- User & Role Footer Card -->
    <div class="border-sidebar-border shrink-0 border-t p-2.5">
      <div
        v-if="!theme.sidebarCollapsed"
        class="bg-sidebar-hover/60 flex items-center gap-2.5 rounded-lg px-2.5 py-2"
      >
        <router-link
          to="/pages/profile"
          class="flex min-w-0 flex-1 items-center gap-2.5 transition hover:opacity-90"
          title="Harry · Profile"
          @click="emit('closeMobile')"
        >
          <span
            class="bg-primary-gradient text-primary-foreground flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-bold shadow-xs"
          >
            HA
          </span>
          <span class="min-w-0 flex-1 leading-tight">
            <span class="text-sidebar-text block truncate text-xs font-semibold">Harry</span>
            <span
              class="bg-primary-soft text-primary mt-0.5 inline-block max-w-full truncate rounded px-1.5 py-0.5 text-[10px] font-medium"
            >
              {{ abilityStore.activeRoleName }}
            </span>
          </span>
        </router-link>
        <router-link
          to="/pages/settings"
          class="text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-text flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition"
          title="Workspace Settings"
          aria-label="Workspace Settings"
          @click="emit('closeMobile')"
        >
          <Settings :size="15" />
        </router-link>
      </div>
      <router-link
        v-else
        to="/pages/profile"
        class="flex items-center justify-center py-0.5 transition hover:opacity-90"
        title="Harry · Profile"
        aria-label="Harry · Profile"
        @click="emit('closeMobile')"
      >
        <span
          class="bg-primary-gradient text-primary-foreground flex h-8 w-8 items-center justify-center rounded-full text-[11px] font-bold shadow-xs"
        >
          HA
        </span>
      </router-link>
    </div>
  </aside>
</template>

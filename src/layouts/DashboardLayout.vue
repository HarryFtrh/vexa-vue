<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { NAVIGATION_GROUPS } from '@/data';
import { setAutoTranslateLocale } from '@/utils/theme';
import { loadLocale, saveLocale } from '@/sdk';
import { useTheme } from '@/composables/useTheme';
import { useAbility } from '@/composables/useAbility';
import VBreadcrumb from '@/components/ui/navigation/VBreadcrumb.vue';
import VShortcutsModal from '@/components/ui/overlays/VShortcutsModal.vue';
import VTooltip from '@/components/ui/overlays/VTooltip.vue';
import SidebarNav from '@/components/layout/SidebarNav.vue';
import TenantSwitcher from '@/components/layout/TenantSwitcher.vue';
import CommandPalette from '@/components/layout/CommandPalette.vue';
import TopbarMenus from '@/components/layout/TopbarMenus.vue';
import ThemePopover from '@/components/layout/ThemePopover.vue';
import { Command, Menu, Search } from '@lucide/vue';

const route = useRoute();
const router = useRouter();
const { theme, toggleSidebar, cycleMode } = useTheme();
const { can } = useAbility();

const mobileMenuOpen = ref(false);
const searchOpen = ref(false);
const shortcutsOpen = ref(false);
const expandedGroups = ref<Record<string, boolean>>({ Dashboards: true });
const locale = ref<'id' | 'en'>(loadLocale());
const navTick = ref(0);
const showRouteBar = ref(false);

const toggleLocale = () => {
  const next = locale.value === 'id' ? 'en' : 'id';
  locale.value = next;
  saveLocale(next);
  setAutoTranslateLocale(next);
};

const SECTION_ROOT: Record<string, string> = {
  dashboards: '/dashboards/analytics',
  apps: '/apps/users',
  system: '/system/audit-logs',
  ui: '/ui/components',
  pages: '/pages/profile'
};

const breadcrumbItems = computed(() => {
  const parts = route.path.split('/').filter(Boolean);
  if (parts.length === 0) return [{ label: 'Dashboards' }, { label: 'Overview' }];
  return parts.map((p, idx) => ({
    label: p
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' '),
    to: idx === 0 ? SECTION_ROOT[p] : undefined
  }));
});

const visibleNavGroups = computed(() =>
  NAVIGATION_GROUPS.map((g) => ({
    ...g,
    items: g.items
      .filter((item) => !item.permission || can(item.permission))
      .map((item) =>
        item.children
          ? { ...item, children: item.children.filter((c) => !c.permission || can(c.permission)) }
          : item
      )
      .filter((item) => !item.children || item.children.length > 0)
  })).filter((g) => g.items.length > 0)
);

const allRoutes = computed(() => {
  const list: Array<{ title: string; to: string; group: string }> = [];
  for (const g of visibleNavGroups.value) {
    const label = g.heading ?? 'Dashboards';
    for (const item of g.items) {
      if (item.to) list.push({ title: item.title, to: item.to, group: label });
      if (item.children) {
        for (const c of item.children) {
          list.push({ title: `${item.title} / ${c.title}`, to: c.to, group: label });
        }
      }
    }
  }
  return list;
});

const isRouteActive = (to?: string) => (to ? route.path === to : false);

const toggleGroup = (title: string) => {
  expandedGroups.value[title] = !expandedGroups.value[title];
};

const navigateTo = (to: string) => {
  router.push(to);
  mobileMenuOpen.value = false;
  searchOpen.value = false;
};

const handleKeydown = (e: KeyboardEvent) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    searchOpen.value = !searchOpen.value;
    return;
  }
  if (e.key === 'Escape') {
    searchOpen.value = false;
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const target = e.target as HTMLElement | null;
  if (
    target &&
    (target.tagName === 'INPUT' ||
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable)
  ) {
    return;
  }
  const key = e.key.toLowerCase();
  if (key === 'b') {
    e.preventDefault();
    toggleSidebar();
  } else if (key === 't') {
    e.preventDefault();
    cycleMode();
  }
};

watch(
  () => route.path,
  (path, prev) => {
    for (const group of visibleNavGroups.value) {
      for (const item of group.items) {
        if (item.children?.some((c) => c.to === path)) {
          expandedGroups.value[item.title] = true;
        }
      }
    }
    if (prev && path !== prev) {
      navTick.value += 1;
      showRouteBar.value = true;
    }
    window.scrollTo(0, 0);
  },
  { immediate: true }
);

onMounted(() => window.addEventListener('keydown', handleKeydown));
onUnmounted(() => window.removeEventListener('keydown', handleKeydown));
</script>

<template>
  <div v-if="showRouteBar" :key="navTick" class="vexa-route-bar" @animationend="showRouteBar = false" />
  <div class="flex min-h-screen" style="color: var(--text-primary)">
    <!-- Mobile Backdrop -->
    <div
      v-if="mobileMenuOpen"
      class="fixed inset-0 z-40 bg-black/50 backdrop-blur-[2px] lg:hidden"
      @click="mobileMenuOpen = false"
    />

    <!-- Collapsible Vertical Sidebar Rail -->
    <SidebarNav
      v-if="theme.layout === 'vertical'"
      :groups="visibleNavGroups"
      :current-path="route.path"
      :expanded-groups="expandedGroups"
      :mobile-open="mobileMenuOpen"
      @toggle-group="toggleGroup"
      @close-mobile="mobileMenuOpen = false"
    />

    <!-- Main Column -->
    <div class="flex min-w-0 flex-1 flex-col">
      <header
        data-vexa-topbar
        class="sticky top-0 z-30 border-b"
        style="background-color: var(--bg-card); border-color: var(--border-color)"
      >
        <div
          class="flex h-[55px] items-center justify-between gap-2 px-4 lg:px-6"
          :class="theme.contentWidth === 'boxed' ? 'mx-auto max-w-[1360px]' : ''"
        >
          <div class="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              class="cursor-pointer rounded-md border p-1.5 lg:hidden"
              style="border-color: var(--border-color)"
              @click="mobileMenuOpen = true"
            >
              <Menu :size="17" />
            </button>

            <router-link
              v-if="theme.layout === 'horizontal'"
              to="/dashboards/analytics"
              class="mr-2 flex items-center gap-2 text-sm font-bold"
            >
              <span
                class="flex h-7 w-7 items-center justify-center rounded-md"
                style="background: var(--primary-gradient); color: var(--primary-foreground)"
              >
                <Command :size="14" />
              </span>
              <span>Vexa</span>
            </router-link>

            <div class="hidden sm:flex">
              <VBreadcrumb :items="breadcrumbItems" />
            </div>
          </div>

          <!-- Centered MacBook Spotlight Search Bar -->
          <div class="flex shrink-0 items-center justify-center">
            <button
              type="button"
              class="vexa-focus-ring flex h-8 w-9 cursor-pointer items-center justify-center gap-2.5 rounded-full border px-2 text-xs transition-all hover:opacity-95 sm:w-64 sm:justify-between sm:px-3.5 md:w-80 lg:w-96"
              style="
                border-color: var(--border-color);
                background-color: var(--bg-subtle);
                color: var(--text-muted);
              "
              aria-label="Open Spotlight Search"
              @click="searchOpen = true"
            >
              <span class="flex min-w-0 items-center gap-2">
                <Search :size="13" class="shrink-0" style="color: var(--text-secondary)" />
                <span class="hidden truncate sm:inline">Search or jump to...</span>
              </span>
              <kbd class="vexa-kbd hidden sm:inline-flex">⌘K</kbd>
            </button>
          </div>

          <div class="flex flex-1 items-center justify-end gap-1.5">
            <TenantSwitcher v-if="theme.layout === 'horizontal'" variant="topbar" />

            <VTooltip :text="`Locale: ${locale.toUpperCase()} (click to switch)`" side="bottom">
              <button
                type="button"
                class="cursor-pointer rounded-md border px-2 py-1.5 font-mono text-[11px] font-semibold uppercase transition hover:opacity-80"
                style="
                  border-color: var(--border-color);
                  color: var(--text-secondary);
                  background-color: var(--bg-card);
                "
                @click="toggleLocale"
              >
                {{ locale }}
              </button>
            </VTooltip>

            <ThemePopover @navigate="navigateTo" />
            <TopbarMenus @navigate="navigateTo" />
          </div>
        </div>

        <div
          v-if="theme.layout === 'horizontal'"
          class="border-t px-4 lg:px-6"
          style="border-color: var(--border-color)"
        >
          <div
            class="flex items-center gap-1 overflow-x-auto py-2"
            :class="theme.contentWidth === 'boxed' ? 'mx-auto max-w-[1360px]' : ''"
          >
            <router-link
              v-for="r in allRoutes.slice(0, 12)"
              :key="r.to"
              :to="r.to"
              class="shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition"
              :style="
                isRouteActive(r.to)
                  ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600 }
                  : { color: 'var(--text-secondary)' }
              "
            >
              {{ r.title }}
            </router-link>
          </div>
        </div>
      </header>

      <main class="flex-1 p-4 lg:p-6">
        <div
          :key="route.path"
          class="vexa-route-enter"
          :class="theme.contentWidth === 'boxed' ? 'mx-auto max-w-[1360px]' : ''"
        >
          <slot />
        </div>
      </main>
    </div>

    <CommandPalette
      v-model:open="searchOpen"
      :routes="allRoutes"
      :locale="locale"
      @navigate="navigateTo"
      @toggle-locale="toggleLocale"
      @open-customizer="navigateTo('/pages/settings?tab=appearance')"
    />
    <VShortcutsModal v-model:open="shortcutsOpen" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useRoute, useRouter } from 'vue-router';
import { useNavigationStore, useThemeStore } from '@/stores';
import VBreadcrumb from '@/components/ui/navigation/VBreadcrumb.vue';
import VShortcutsModal from '@/components/ui/overlays/VShortcutsModal.vue';
import VTooltip from '@/components/ui/overlays/VTooltip.vue';
import SidebarNav from '@/components/layout/SidebarNav.vue';
import TenantSwitcher from '@/components/layout/TenantSwitcher.vue';
import CommandPalette from '@/components/layout/CommandPalette.vue';
import TopbarMenus from '@/components/layout/TopbarMenus.vue';
import ThemePopover from '@/components/layout/ThemePopover.vue';
import SessionLockModal from '@/components/layout/SessionLockModal.vue';
import { Command, Menu, Search } from '@lucide/vue';

const route = useRoute();
const router = useRouter();
const themeStore = useThemeStore();
const navStore = useNavigationStore();
const { theme } = themeStore;
const { toggleSidebar, cycleMode } = themeStore;
const { expandedGroups, mobileMenuOpen, searchOpen, shortcutsOpen, locale, visibleNavGroups, allRoutes } =
  storeToRefs(navStore);
const { toggleGroup, toggleLocale, closeOverlays } = navStore;

const navTick = ref(0);
const showRouteBar = ref(false);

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

const isRouteActive = (to?: string) => (to ? route.path === to : false);

const navigateTo = (to: string) => {
  router.push(to);
  closeOverlays();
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
  <a href="#vexa-main-content" class="vexa-skip-link">Skip to main content</a>
  <div v-if="showRouteBar" :key="navTick" class="vexa-route-bar" @animationend="showRouteBar = false" />
  <div class="text-foreground flex min-h-screen">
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
      <!-- Floating Glassmorphic Topbar -->
      <div class="vexa-no-print sticky top-0 z-30 px-4 pt-3 lg:px-6">
        <header
          data-vexa-topbar
          data-vexa-shell-topbar
          class="bg-card/85 border-border/80 rounded-xl border shadow-sm backdrop-blur-md transition-shadow"
          :class="theme.contentWidth === 'boxed' ? 'mx-auto max-w-[1360px]' : ''"
        >
          <div class="flex h-14 items-center justify-between gap-3 px-3.5 lg:px-4">
            <!-- Left Zone: Mobile Trigger, Horizontal Logo, Spotlight Search & Subtle Breadcrumb -->
            <div class="flex min-w-0 flex-1 items-center gap-2.5 sm:gap-3">
              <button
                type="button"
                class="vexa-focus-ring text-secondary hover:bg-subtle hover:text-foreground flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition lg:hidden"
                aria-label="Open navigation menu"
                @click="mobileMenuOpen = true"
              >
                <Menu :size="18" />
              </button>

              <router-link
                v-if="theme.layout === 'horizontal'"
                to="/dashboards/analytics"
                class="mr-1 flex shrink-0 items-center gap-2 text-sm font-bold"
              >
                <span
                  class="text-primary-foreground bg-primary-gradient shadow-brand flex h-7 w-7 items-center justify-center rounded-lg"
                >
                  <Command :size="14" />
                </span>
                <span class="hidden sm:inline">Vexa</span>
              </router-link>

              <!-- Spotlight Search Trigger (Vuexy Left-Aligned) -->
              <button
                type="button"
                class="vexa-focus-ring text-muted hover:bg-subtle hover:border-border/70 sm:bg-subtle/70 flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-transparent text-xs transition sm:w-56 sm:justify-between sm:rounded-lg sm:px-3 md:w-64 lg:w-72"
                aria-label="Open Spotlight Search"
                @click="searchOpen = true"
              >
                <span class="flex min-w-0 items-center gap-2">
                  <Search :size="15" class="text-secondary shrink-0" />
                  <span class="hidden truncate sm:inline">Search...</span>
                </span>
                <kbd class="vexa-kbd hidden sm:inline-flex">⌘K</kbd>
              </button>

              <span class="bg-border/80 hidden h-4 w-px shrink-0 xl:inline-block" aria-hidden="true" />
              <div class="hidden min-w-0 xl:flex">
                <VBreadcrumb :items="breadcrumbItems" />
              </div>
            </div>

            <!-- Right Zone: Tenant (Horizontal), Locale, Theme & Menus -->
            <div class="flex shrink-0 items-center gap-1">
              <TenantSwitcher v-if="theme.layout === 'horizontal'" variant="topbar" />

              <VTooltip :text="`Locale: ${locale.toUpperCase()} (click to switch)`" side="bottom">
                <button
                  type="button"
                  class="vexa-focus-ring text-secondary hover:bg-subtle hover:text-foreground flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-full px-2 font-mono text-[11px] font-semibold uppercase transition"
                  @click="toggleLocale"
                >
                  {{ locale }}
                </button>
              </VTooltip>

              <ThemePopover @navigate="navigateTo" />
              <TopbarMenus @navigate="navigateTo" />
            </div>
          </div>

          <div v-if="theme.layout === 'horizontal'" class="border-border/80 border-t px-3 py-1.5">
            <div class="flex items-center gap-1 overflow-x-auto">
              <router-link
                v-for="r in allRoutes.slice(0, 12)"
                :key="r.to"
                :to="r.to"
                class="shrink-0 rounded-lg px-2.5 py-1.5 text-xs font-medium transition"
                :class="
                  isRouteActive(r.to)
                    ? 'bg-primary-soft text-primary font-semibold'
                    : 'text-secondary hover:bg-subtle hover:text-foreground'
                "
              >
                {{ r.title }}
              </router-link>
            </div>
          </div>
        </header>
      </div>

      <main
        id="vexa-main-content"
        tabindex="-1"
        class="@container flex-1 px-4 pt-5 pb-6 focus:outline-none lg:px-6"
      >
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
    <SessionLockModal />
  </div>
</template>

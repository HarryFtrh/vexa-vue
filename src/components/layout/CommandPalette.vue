<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import type { GlobalSearchHit } from '@/sdk';
import { vexaClient } from '@/sdk/instance';
import { useTheme } from '@/composables/useTheme';
import { Search, X } from '@lucide/vue';

interface PaletteRoute {
  title: string;
  to: string;
  group: string;
}

const props = defineProps<{
  open: boolean;
  routes: PaletteRoute[];
  locale: 'id' | 'en';
}>();

const emit = defineEmits<{
  (e: 'update:open', val: boolean): void;
  (e: 'navigate', to: string): void;
  (e: 'toggle-locale'): void;
  (e: 'open-customizer'): void;
}>();

const { theme, cycleMode, toggleSidebar } = useTheme();
const searchQuery = ref('');
const searchHits = ref<GlobalSearchHit[]>([]);
const paletteIndex = ref(0);
const searchInputEl = ref<HTMLInputElement | null>(null);

watch(
  () => props.open,
  async (val) => {
    if (val) {
      paletteIndex.value = 0;
      await nextTick();
      searchInputEl.value?.focus();
    } else {
      searchQuery.value = '';
    }
  }
);

const onSearchInput = async () => {
  paletteIndex.value = 0;
  const res = await vexaClient.search.query(searchQuery.value);
  searchHits.value = res.data;
};

const filteredRoutes = computed(() => {
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return props.routes.slice(0, 8);
  return props.routes.filter((r) => r.title.toLowerCase().includes(q) || r.group.toLowerCase().includes(q));
});

const quickActions = computed(() => {
  const all = [
    {
      id: 'theme',
      title: `Cycle Theme Mode (${theme.mode})`,
      badge: 'Action',
      run: () => {
        cycleMode();
        emit('update:open', false);
      }
    },
    {
      id: 'locale',
      title: `Switch Language (${props.locale.toUpperCase()} -> ${props.locale === 'en' ? 'ID' : 'EN'})`,
      badge: 'i18n',
      run: () => {
        emit('toggle-locale');
        emit('update:open', false);
      }
    },
    {
      id: 'customizer',
      title: 'Open Appearance Customizer',
      badge: 'Theme',
      run: () => {
        emit('update:open', false);
        emit('open-customizer');
      }
    },
    {
      id: 'sidebar',
      title: theme.sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar',
      badge: 'Layout',
      run: () => {
        toggleSidebar();
        emit('update:open', false);
      }
    }
  ];
  const q = searchQuery.value.trim().toLowerCase();
  return q ? all.filter((a) => a.title.toLowerCase().includes(q) || a.badge.toLowerCase().includes(q)) : all;
});

const paletteTotal = computed(
  () => quickActions.value.length + searchHits.value.length + filteredRoutes.value.length
);

const onKeydown = (e: KeyboardEvent) => {
  const total = paletteTotal.value;
  if (!total) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    paletteIndex.value = (paletteIndex.value + 1) % total;
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    paletteIndex.value = (paletteIndex.value - 1 + total) % total;
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const idx = paletteIndex.value;
    if (idx < quickActions.value.length) {
      quickActions.value[idx].run();
    } else if (idx < quickActions.value.length + searchHits.value.length) {
      emit('navigate', searchHits.value[idx - quickActions.value.length].to);
    } else {
      const r = filteredRoutes.value[idx - quickActions.value.length - searchHits.value.length];
      if (r) emit('navigate', r.to);
    }
  }
};
</script>

<template>
  <div
    v-if="open"
    class="vexa-backdrop-in fixed inset-0 z-50 flex items-center justify-center bg-black/45 px-4 pb-[10vh] backdrop-blur-md"
    @click.self="emit('update:open', false)"
  >
    <div
      class="vexa-modal-in w-full max-w-xl overflow-hidden rounded-2xl"
      style="
        background-color: var(--bg-card);
        backdrop-filter: blur(24px);
        border: 1px solid var(--border-strong);
        box-shadow: var(--shadow-dropdown);
      "
    >
      <div class="flex items-center gap-3 border-b px-4 py-3.5" style="border-color: var(--border-color)">
        <Search :size="18" style="color: var(--primary)" />
        <input
          ref="searchInputEl"
          v-model="searchQuery"
          type="text"
          placeholder="Jump to any page, action, or search records..."
          class="w-full bg-transparent text-[15px] focus:outline-none"
          @input="onSearchInput"
          @keydown="onKeydown"
        />
        <button
          type="button"
          class="cursor-pointer rounded p-1"
          style="color: var(--text-muted)"
          @click="emit('update:open', false)"
        >
          <X :size="15" />
        </button>
      </div>

      <div class="max-h-80 space-y-1 overflow-y-auto p-1.5">
        <div v-if="quickActions.length > 0" class="border-b pb-1.5" style="border-color: var(--border-color)">
          <p
            class="px-3 py-1 text-[10px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            Quick Actions
          </p>
          <button
            type="button"
            v-for="(act, idx) in quickActions"
            :key="act.id"
            class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-xs transition"
            :style="
              paletteIndex === idx
                ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600 }
                : {}
            "
            @mouseenter="paletteIndex = idx"
            @click="act.run()"
          >
            <span>{{ act.title }}</span>
            <span
              class="rounded px-1.5 py-0.5 font-mono text-[10px]"
              style="background-color: var(--bg-subtle); color: var(--text-muted)"
              >{{ act.badge }}</span
            >
          </button>
        </div>

        <div v-if="searchHits.length > 0" class="border-b pb-1.5" style="border-color: var(--border-color)">
          <p
            class="px-3 py-1 text-[10px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            Records (Scout Search)
          </p>
          <button
            type="button"
            v-for="(hit, idx) in searchHits"
            :key="`${hit.type}-${hit.id}`"
            class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-xs transition"
            :style="
              paletteIndex === quickActions.length + idx
                ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600 }
                : {}
            "
            @mouseenter="paletteIndex = quickActions.length + idx"
            @click="emit('navigate', hit.to)"
          >
            <div>
              <p class="font-medium">{{ hit.title }}</p>
              <p class="text-[11px]" style="color: var(--text-muted)">{{ hit.subtitle }}</p>
            </div>
            <span class="font-mono text-[10px] uppercase" style="color: var(--primary)">{{ hit.type }}</span>
          </button>
        </div>

        <div v-if="filteredRoutes.length > 0">
          <p
            class="px-3 py-1 text-[10px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            Pages
          </p>
          <button
            type="button"
            v-for="(item, idx) in filteredRoutes"
            :key="item.to"
            class="flex w-full cursor-pointer items-center justify-between rounded-md px-3 py-2 text-left text-xs transition"
            :style="
              paletteIndex === quickActions.length + searchHits.length + idx
                ? { backgroundColor: 'var(--primary-soft)', color: 'var(--primary)', fontWeight: 600 }
                : {}
            "
            @mouseenter="paletteIndex = quickActions.length + searchHits.length + idx"
            @click="emit('navigate', item.to)"
          >
            <span class="font-medium">{{ item.title }}</span>
            <span class="font-mono text-[10px]" style="color: var(--text-muted)">{{ item.group }}</span>
          </button>
        </div>

        <p v-if="paletteTotal === 0" class="py-8 text-center text-xs" style="color: var(--text-muted)">
          No matching commands or pages.
        </p>
      </div>

      <div
        class="flex items-center justify-between border-t px-4 py-2 font-mono text-[10px]"
        style="
          border-color: var(--border-color);
          background-color: var(--bg-subtle);
          color: var(--text-muted);
        "
      >
        <span>↑↓ Navigate · ↵ Select · Esc Close</span>
        <span>⌘K Command Palette</span>
      </div>
    </div>
  </div>
</template>

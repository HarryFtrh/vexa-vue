<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import {
  DEFAULT_PRIMARY_COLOR,
  THEME_FONTS,
  THEME_PRESETS,
  type ThemeMode,
  type ThemePreset
} from '@/utils/theme';
import { useTheme } from '@/composables/useTheme';
import { Check, Moon, RotateCcw, SlidersHorizontal, Sun, SunMoon } from '@lucide/vue';

const emit = defineEmits<{
  navigate: [to: string];
}>();

const { theme, resetTheme } = useTheme();
const open = ref(false);
const rootEl = ref<HTMLElement | null>(null);

const modes: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'semi-dark', label: 'Semi', icon: SunMoon }
];

const pickPreset = (id: ThemePreset) => {
  theme.customColor = '';
  theme.preset = id;
};

const onCustomColor = (e: Event) => {
  theme.customColor = (e.target as HTMLInputElement).value;
};

const openFullSettings = () => {
  open.value = false;
  emit('navigate', '/pages/settings?tab=appearance');
};

const onOutside = (e: MouseEvent) => {
  if (open.value && rootEl.value && !rootEl.value.contains(e.target as Node)) open.value = false;
};

const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) open.value = false;
};

onMounted(() => {
  document.addEventListener('mousedown', onOutside);
  document.addEventListener('keydown', onKey);
});

onUnmounted(() => {
  document.removeEventListener('mousedown', onOutside);
  document.removeEventListener('keydown', onKey);
});
</script>

<template>
  <div ref="rootEl" class="relative">
    <button
      type="button"
      class="flex cursor-pointer items-center gap-1.5 rounded-md border p-1.5 transition hover:opacity-85"
      :style="{
        borderColor: open ? 'var(--primary)' : 'var(--border-color)',
        color: open ? 'var(--primary)' : 'var(--text-secondary)',
        backgroundColor: open ? 'var(--primary-soft)' : 'transparent'
      }"
      aria-label="Theme & Palette"
      :aria-expanded="open"
      @click="open = !open"
    >
      <Sun v-if="theme.mode === 'light'" :size="15" />
      <Moon v-else-if="theme.mode === 'dark'" :size="15" />
      <SunMoon v-else :size="15" />
    </button>

    <div
      v-if="open"
      class="vexa-dropdown-in absolute -right-16 z-50 mt-2 w-72 max-w-[calc(100vw-1.5rem)] overflow-hidden rounded-xl border sm:right-0"
      style="
        background-color: var(--bg-card);
        border-color: var(--border-color);
        box-shadow: var(--shadow-dropdown);
      "
    >
      <!-- Header -->
      <div
        class="flex items-center justify-between border-b px-3.5 py-2.5"
        style="border-color: var(--border-color)"
      >
        <span class="text-[11px] font-semibold tracking-wider uppercase" style="color: var(--text-muted)">
          Theme &amp; Palette
        </span>
        <button
          type="button"
          class="flex cursor-pointer items-center gap-1 rounded px-1.5 py-0.5 text-[11px] transition hover:opacity-80"
          style="color: var(--text-muted)"
          title="Reset defaults"
          @click="resetTheme"
        >
          <RotateCcw :size="11" /> Reset
        </button>
      </div>

      <div class="space-y-4 p-3.5">
        <!-- Surface Mode -->
        <div
          class="grid grid-cols-3 gap-1 rounded-lg border p-1"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <button
            v-for="m in modes"
            :key="m.id"
            type="button"
            class="flex cursor-pointer items-center justify-center gap-1.5 rounded-md py-1.5 text-[11px] font-semibold transition"
            :style="
              theme.mode === m.id
                ? {
                    background: 'var(--primary-gradient)',
                    color: 'var(--primary-foreground)',
                    boxShadow: 'var(--shadow-primary)'
                  }
                : { color: 'var(--text-secondary)' }
            "
            @click="theme.mode = m.id"
          >
            <component :is="m.icon" :size="12" />
            {{ m.label }}
          </button>
        </div>

        <!-- 12 Curated Palettes -->
        <div>
          <div
            class="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            <span>Accent Palette</span>
            <span class="font-mono normal-case">{{ theme.customColor || theme.preset }}</span>
          </div>
          <div class="grid grid-cols-6 gap-2">
            <button
              v-for="p in THEME_PRESETS"
              :key="p.id"
              type="button"
              class="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-white transition-transform hover:scale-110"
              :style="{
                background: p.gradient,
                boxShadow:
                  !theme.customColor && theme.preset === p.id
                    ? '0 0 0 2px var(--bg-card), 0 0 0 4px var(--primary)'
                    : 'none'
              }"
              :title="`${p.label} — ${p.tagline}`"
              @click="pickPreset(p.id)"
            >
              <Check v-if="!theme.customColor && theme.preset === p.id" :size="13" :stroke-width="2.75" />
            </button>
          </div>
        </div>

        <!-- Custom Brand Hex -->
        <div
          class="flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-xs"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <span class="text-[11px] font-medium" style="color: var(--text-secondary)">Custom Hex</span>
          <label class="flex cursor-pointer items-center gap-1.5">
            <input
              type="color"
              :value="theme.customColor || DEFAULT_PRIMARY_COLOR"
              class="h-4 w-5 cursor-pointer border-0 bg-transparent p-0"
              @input="onCustomColor"
            />
            <span class="font-mono text-[10px] uppercase" style="color: var(--text-muted)">
              {{ theme.customColor || 'Pick' }}
            </span>
          </label>
        </div>
        <!-- Font Family -->
        <div>
          <div
            class="mb-2 flex items-center justify-between text-[10px] font-semibold tracking-wider uppercase"
            style="color: var(--text-muted)"
          >
            <span>Font Family</span>
            <span class="font-mono normal-case">
              {{ THEME_FONTS.find((f) => f.id === (theme.font ?? 'public-sans'))?.label }}
            </span>
          </div>
          <div class="flex flex-wrap gap-1.5">
            <button
              v-for="f in THEME_FONTS"
              :key="f.id"
              type="button"
              class="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-medium transition"
              :style="
                (theme.font ?? 'public-sans') === f.id
                  ? {
                      borderColor: 'var(--primary)',
                      backgroundColor: 'var(--primary-soft)',
                      color: 'var(--primary)',
                      fontFamily: f.family
                    }
                  : {
                      borderColor: 'var(--border-color)',
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-secondary)',
                      fontFamily: f.family
                    }
              "
              @click="theme.font = f.id"
            >
              <Check v-if="(theme.font ?? 'public-sans') === f.id" :size="11" :stroke-width="2.5" />
              {{ f.label }}
            </button>
          </div>
        </div>
      </div>

      <!-- Footer to Full Appearance Studio -->
      <div
        class="border-t px-3.5 py-2"
        style="border-color: var(--border-color); background-color: var(--bg-subtle)"
      >
        <button
          type="button"
          class="flex w-full cursor-pointer items-center justify-between text-[11px] font-medium transition hover:opacity-80"
          style="color: var(--primary)"
          @click="openFullSettings"
        >
          <span class="flex items-center gap-1.5">
            <SlidersHorizontal :size="12" /> Radius, layout &amp; RTL settings
          </span>
          <span>→</span>
        </button>
      </div>
    </div>
  </div>
</template>

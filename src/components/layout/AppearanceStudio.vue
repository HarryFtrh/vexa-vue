<script setup lang="ts">
import {
  THEME_FONTS,
  THEME_PRESETS,
  type ThemeMode,
  type ThemePreset,
  type ThemeRadius
} from '@/utils/theme';
import { useTheme } from '@/composables/useTheme';
import { VBadge, VButton, VCard, VProgress } from '@/components/ui';
import { Check, Palette, RotateCcw, Sparkles } from '@lucide/vue';

const { theme, resetTheme } = useTheme();

const modes: Array<{
  id: ThemeMode;
  label: string;
  desc: string;
  bg: string;
  rail: string;
  card: string;
}> = [
  {
    id: 'dark',
    label: 'Obsidian Dark',
    desc: 'Deep dark glass + aurora glow',
    bg: '#090b12',
    rail: '#0e111b',
    card: '#181e30'
  },
  {
    id: 'light',
    label: 'Crisp Light',
    desc: 'Frosted studio zinc canvas',
    bg: '#f7f7f9',
    rail: '#ffffff',
    card: '#ffffff'
  },
  {
    id: 'semi-dark',
    label: 'Semi-Dark Rail',
    desc: 'Dark sidebar + light canvas',
    bg: '#f7f7f9',
    rail: '#0e111b',
    card: '#ffffff'
  }
];

const radii: Array<{ id: ThemeRadius; label: string; px: string }> = [
  { id: 'sharp', label: 'Sharp', px: '4px' },
  { id: 'balanced', label: 'Balanced', px: '8px' },
  { id: 'rounded', label: 'Rounded', px: '12px' },
  { id: 'pill', label: 'Soft Pill', px: '16px' }
];

const selectPreset = (id: ThemePreset) => {
  theme.customColor = '';
  theme.preset = id;
};

const onCustomColor = (e: Event) => {
  const val = (e.target as HTMLInputElement).value;
  theme.customColor = val;
};

const clearCustomColor = () => {
  theme.customColor = '';
};

const handleReset = () => {
  resetTheme();
};
</script>

<template>
  <div class="space-y-6">
    <!-- Surface Mode Visual Selector -->
    <VCard
      title="Surface Mode"
      subtitle="Choose your base atmospheric depth — Obsidian Dark, Crisp Light, or Semi-Dark Rail"
    >
      <template #actions>
        <VButton variant="secondary" size="xs" @click="handleReset">
          <RotateCcw :size="12" /> Reset Defaults
        </VButton>
      </template>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <button
          v-for="m in modes"
          :key="m.id"
          type="button"
          class="group cursor-pointer overflow-hidden rounded-xl border p-3 text-left transition-all"
          :style="
            theme.mode === m.id
              ? {
                  borderColor: 'var(--primary)',
                  backgroundColor: 'var(--primary-soft)',
                  boxShadow: '0 0 0 1px var(--primary-ring)'
                }
              : { borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-subtle)' }
          "
          @click="theme.mode = m.id"
        >
          <!-- Mini App Wireframe Preview -->
          <div
            class="mb-3 flex h-20 overflow-hidden rounded-lg border p-1.5"
            :style="{ backgroundColor: m.bg, borderColor: 'rgba(148, 163, 184, 0.22)' }"
          >
            <div class="mr-1.5 w-6 shrink-0 rounded" :style="{ backgroundColor: m.rail }" />
            <div class="flex flex-1 flex-col gap-1.5">
              <div class="h-3 w-2/3 rounded" style="background: var(--primary-gradient)" />
              <div class="grid flex-1 grid-cols-2 gap-1.5">
                <div class="rounded" :style="{ backgroundColor: m.card }" />
                <div class="rounded" :style="{ backgroundColor: m.card }" />
              </div>
            </div>
          </div>
          <div class="flex items-center justify-between">
            <span class="text-xs font-semibold">{{ m.label }}</span>
            <Check v-if="theme.mode === m.id" :size="14" style="color: var(--primary)" />
          </div>
          <p class="mt-0.5 text-[11px]" style="color: var(--text-muted)">{{ m.desc }}</p>
        </button>
      </div>
    </VCard>

    <!-- 12 Curated Luxury Accent Palettes + Custom Brand Hex -->
    <VCard
      title="Color Palette & Brand Accent"
      subtitle="12 curated multi-stop luxury gradients or pick any custom brand hex color"
    >
      <template #actions>
        <VBadge variant="primary">12 Presets + Custom Hex</VBadge>
      </template>

      <div class="space-y-5">
        <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <button
            v-for="p in THEME_PRESETS"
            :key="p.id"
            type="button"
            class="flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left transition-all hover:-translate-y-0.5"
            :style="
              !theme.customColor && theme.preset === p.id
                ? {
                    borderColor: 'var(--primary)',
                    backgroundColor: 'var(--primary-soft)',
                    boxShadow: '0 0 0 1px var(--primary-ring)'
                  }
                : { borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-subtle)' }
            "
            @click="selectPreset(p.id)"
          >
            <span
              class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-white shadow-sm"
              :style="{ background: p.gradient }"
            >
              <Check v-if="!theme.customColor && theme.preset === p.id" :size="15" :stroke-width="2.5" />
            </span>
            <div class="min-w-0">
              <p class="truncate text-xs font-semibold">{{ p.label }}</p>
              <p class="truncate text-[10px]" style="color: var(--text-muted)">{{ p.tagline }}</p>
            </div>
          </button>
        </div>

        <!-- Custom Brand Color Picker Bar -->
        <div
          class="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-4"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <div class="flex items-center gap-3">
            <span
              class="flex h-9 w-9 items-center justify-center rounded-lg"
              style="background: var(--primary-gradient); color: var(--primary-foreground)"
            >
              <Palette :size="16" />
            </span>
            <div>
              <p class="text-xs font-semibold">Custom Brand Hex</p>
              <p class="text-[11px]" style="color: var(--text-muted)">
                Pick any company color — soft tints, rings, and gradients adapt automatically.
              </p>
            </div>
          </div>

          <div class="flex items-center gap-2.5">
            <label
              class="flex cursor-pointer items-center gap-2 rounded-lg border px-2.5 py-1.5 text-xs"
              style="border-color: var(--border-color); background-color: var(--bg-card)"
            >
              <input
                type="color"
                :value="theme.customColor || '#6366f1'"
                class="h-5 w-6 cursor-pointer border-0 bg-transparent p-0"
                @input="onCustomColor"
              />
              <span class="font-mono text-[11px] uppercase">
                {{ theme.customColor || 'Preset Active' }}
              </span>
            </label>
            <VButton v-if="theme.customColor" variant="ghost" size="xs" @click="clearCustomColor">
              Clear
            </VButton>
          </div>
        </div>
      </div>
    </VCard>

    <!-- Typography / Font Family Switcher -->
    <VCard
      title="Typography"
      subtitle="Switch the global UI typeface on demand — unused fonts are never downloaded"
    >
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <button
          v-for="f in THEME_FONTS"
          :key="f.id"
          type="button"
          class="flex cursor-pointer flex-col items-start rounded-xl border p-3 text-left transition"
          :style="
            (theme.font ?? 'public-sans') === f.id
              ? {
                  borderColor: 'var(--primary)',
                  backgroundColor: 'var(--primary-soft)'
                }
              : { borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-card)' }
          "
          @click="theme.font = f.id"
        >
          <div class="flex w-full items-center justify-between">
            <span class="text-lg font-bold tracking-tight" :style="{ fontFamily: f.family }">Aa</span>
            <Check v-if="(theme.font ?? 'public-sans') === f.id" :size="14" style="color: var(--primary)" />
          </div>
          <p class="mt-2 text-xs font-semibold">{{ f.label }}</p>
          <p class="mt-0.5 text-[11px]" style="color: var(--text-muted)">{{ f.tagline }}</p>
        </button>
      </div>
    </VCard>

    <!-- Geometry, Layout & Live Preview -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-12">
      <VCard
        class="lg:col-span-7"
        title="Geometry & Workspace Layout"
        subtitle="Tune corner radius, card depth, navigation chrome, container width, and writing direction"
      >
        <div class="space-y-5 text-xs">
          <div>
            <p
              class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
              style="color: var(--text-muted)"
            >
              Corner Radius
            </p>
            <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <button
                v-for="r in radii"
                :key="r.id"
                type="button"
                class="flex cursor-pointer flex-col items-center gap-1.5 rounded-lg border p-2.5 transition"
                :style="
                  theme.radius === r.id
                    ? {
                        borderColor: 'var(--primary)',
                        backgroundColor: 'var(--primary-soft)',
                        color: 'var(--primary)'
                      }
                    : { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }
                "
                @click="theme.radius = r.id"
              >
                <span class="h-5 w-8 border-2" :style="{ borderRadius: r.px, borderColor: 'currentColor' }" />
                <span class="font-semibold">{{ r.label }}</span>
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <p
                class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
                style="color: var(--text-muted)"
              >
                Surface Style
              </p>
              <div class="grid grid-cols-2 gap-1.5">
                <button
                  v-for="s in ['crisp', 'elevated'] as const"
                  :key="s"
                  type="button"
                  class="cursor-pointer rounded-lg border px-3 py-2 font-medium capitalize transition"
                  :style="
                    theme.skin === s
                      ? {
                          borderColor: 'var(--primary)',
                          backgroundColor: 'var(--primary-soft)',
                          color: 'var(--primary)'
                        }
                      : { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }
                  "
                  @click="theme.skin = s"
                >
                  {{ s }}
                </button>
              </div>
            </div>

            <div>
              <p
                class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
                style="color: var(--text-muted)"
              >
                Navigation Mode
              </p>
              <div class="grid grid-cols-2 gap-1.5">
                <button
                  v-for="l in ['vertical', 'horizontal'] as const"
                  :key="l"
                  type="button"
                  class="cursor-pointer rounded-lg border px-3 py-2 font-medium capitalize transition"
                  :style="
                    theme.layout === l
                      ? {
                          borderColor: 'var(--primary)',
                          backgroundColor: 'var(--primary-soft)',
                          color: 'var(--primary)'
                        }
                      : { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }
                  "
                  @click="theme.layout = l"
                >
                  {{ l }}
                </button>
              </div>
            </div>

            <div>
              <p
                class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
                style="color: var(--text-muted)"
              >
                Container Width
              </p>
              <div class="grid grid-cols-2 gap-1.5">
                <button
                  v-for="w in ['fluid', 'boxed'] as const"
                  :key="w"
                  type="button"
                  class="cursor-pointer rounded-lg border px-3 py-2 font-medium capitalize transition"
                  :style="
                    theme.contentWidth === w
                      ? {
                          borderColor: 'var(--primary)',
                          backgroundColor: 'var(--primary-soft)',
                          color: 'var(--primary)'
                        }
                      : { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }
                  "
                  @click="theme.contentWidth = w"
                >
                  {{ w }}
                </button>
              </div>
            </div>

            <div>
              <p
                class="mb-2 text-[10px] font-semibold tracking-wider uppercase"
                style="color: var(--text-muted)"
              >
                Text Direction
              </p>
              <div class="grid grid-cols-2 gap-1.5">
                <button
                  v-for="d in ['ltr', 'rtl'] as const"
                  :key="d"
                  type="button"
                  class="cursor-pointer rounded-lg border px-3 py-2 font-medium uppercase transition"
                  :style="
                    theme.direction === d
                      ? {
                          borderColor: 'var(--primary)',
                          backgroundColor: 'var(--primary-soft)',
                          color: 'var(--primary)'
                        }
                      : { borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }
                  "
                  @click="theme.direction = d"
                >
                  {{ d }}
                </button>
              </div>
            </div>
          </div>
        </div>
      </VCard>

      <!-- Live Theme Preview -->
      <div class="vexa-card-hero flex flex-col justify-between gap-4 p-5 lg:col-span-5">
        <div class="space-y-3">
          <div class="flex items-center justify-between">
            <VBadge variant="primary" solid>
              <Sparkles :size="11" class="mr-1 inline" /> Live Preview
            </VBadge>
            <span class="font-mono text-[11px]" style="color: var(--text-muted)">
              {{ theme.mode }} · {{ theme.customColor || theme.preset }}
            </span>
          </div>
          <h3 class="text-base font-bold tracking-tight">Vexa Luxury Surface</h3>
          <p class="text-xs leading-relaxed" style="color: var(--text-secondary)">
            Buttons, specular borders, glow badges, progress shimmer, and ECharts palettes adapt instantly
            across every view.
          </p>
          <VProgress :value="76" label="Accent Shimmer Bar" show-value size="sm" />
        </div>

        <div class="flex flex-wrap items-center gap-2 pt-2">
          <VButton variant="primary" size="sm">Primary Action</VButton>
          <VButton variant="secondary" size="sm">Secondary</VButton>
          <VBadge variant="success">Healthy</VBadge>
        </div>
      </div>
    </div>
  </div>
</template>

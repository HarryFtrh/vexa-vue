<script setup lang="ts">
import { PRIMITIVE_PALETTE, THEME_PRESETS, tokens } from '@/utils/theme';
import { VBadge, VCard, VCopyButton, VPageHeader } from '@/components/ui';
import { useTheme } from '@/composables/useTheme';
import { toast } from '@/composables/useToast';

const { theme } = useTheme();

const semanticSwatches = [
  { name: 'Primary', cssVar: tokens.primary },
  { name: 'Primary Soft', cssVar: tokens.primarySoft },
  { name: 'Success', cssVar: tokens.success },
  { name: 'Warning', cssVar: tokens.warning },
  { name: 'Danger', cssVar: tokens.danger },
  { name: 'Info', cssVar: tokens.info },
  { name: 'Body Surface', cssVar: tokens.bgBody },
  { name: 'Card Surface', cssVar: tokens.bgCard },
  { name: 'Subtle Surface', cssVar: tokens.bgSubtle },
  { name: 'Border', cssVar: tokens.border },
  { name: 'Text Primary', cssVar: tokens.textPrimary },
  { name: 'Text Muted', cssVar: tokens.textMuted }
];

const primitiveSwatches = Object.entries(PRIMITIVE_PALETTE).map(([name, hex]) => ({ name, hex }));

const radii = [
  { label: 'sm (6px)', css: tokens.radius.sm },
  { label: 'md (8px)', css: tokens.radius.md },
  { label: 'lg (10px)', css: tokens.radius.lg },
  { label: 'xl (12px)', css: tokens.radius.xl }
];

const shadows = [
  { label: 'shadow-xs', css: tokens.shadow.xs },
  { label: 'shadow-card', css: tokens.shadow.card },
  { label: 'shadow-card-hover', css: tokens.shadow.cardHover },
  { label: 'shadow-dropdown', css: tokens.shadow.dropdown }
];
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Design Tokens & Typography"
      subtitle="Semantic tokens, palette presets, typography, and spacing."
    />

    <!-- Interactive Accent Presets -->
    <VCard
      title="12 Curated Luxury Palettes (Click to Apply Live)"
      subtitle="Multi-stop brand gradients — full theme & custom hex studio lives in Settings → Appearance"
    >
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <button
          v-for="p in THEME_PRESETS"
          :key="p.id"
          type="button"
          class="flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 text-left transition hover:-translate-y-0.5"
          :style="
            !theme.customColor && theme.preset === p.id
              ? { borderColor: 'var(--primary)', backgroundColor: 'var(--primary-soft)' }
              : { borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-card)' }
          "
          @click="
            theme.customColor = '';
            theme.preset = p.id;
            toast.success(`Palette switched to ${p.label}`);
          "
        >
          <span class="h-7 w-7 shrink-0 rounded-lg" :style="{ background: p.gradient }" />
          <div class="min-w-0">
            <p class="truncate text-xs font-semibold">{{ p.label }}</p>
            <p class="truncate text-[10px]" style="color: var(--text-muted)">{{ p.tagline }}</p>
          </div>
        </button>
      </div>
    </VCard>

    <!-- Tier 2 Semantic Tokens -->
    <VCard
      title="Tier 2 · Semantic Tokens"
      subtitle="Adaptive CSS custom properties that automatically respond to Light, Dimmed Slate Dark, and Semi-Dark"
    >
      <div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div
          v-for="s in semanticSwatches"
          :key="s.name"
          class="flex items-center justify-between gap-2 rounded-lg border p-2.5"
          style="border-color: var(--border-color); background-color: var(--bg-subtle)"
        >
          <div class="flex min-w-0 items-center gap-2.5">
            <span
              class="h-8 w-8 shrink-0 rounded-md border"
              :style="{ backgroundColor: s.cssVar, borderColor: 'var(--border-strong)' }"
            />
            <div class="min-w-0">
              <p class="truncate text-xs font-semibold">{{ s.name }}</p>
              <code class="block truncate font-mono text-[10px]" style="color: var(--text-muted)">
                {{ s.cssVar }}
              </code>
            </div>
          </div>
          <VCopyButton :value="s.cssVar" size="xs" variant="ghost" />
        </div>
      </div>
    </VCard>

    <!-- Tier 1 Primitive Palette -->
    <VCard
      title="Tier 1 · Primitive Palette"
      subtitle="Raw reference colors exported by PRIMITIVE_PALETTE for Canvas & ECharts integrations"
    >
      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
        <div
          v-for="p in primitiveSwatches"
          :key="p.name"
          class="flex items-center justify-between gap-2 rounded-lg border p-2"
          style="border-color: var(--border-color); background-color: var(--bg-card)"
        >
          <div class="flex min-w-0 items-center gap-2">
            <span
              class="h-7 w-7 shrink-0 rounded border"
              :style="{ backgroundColor: p.hex, borderColor: 'var(--border-color)' }"
            />
            <div class="min-w-0">
              <p class="truncate text-[11px] font-semibold">{{ p.name }}</p>
              <code class="font-mono text-[10px]" style="color: var(--text-muted)">{{ p.hex }}</code>
            </div>
          </div>
          <VCopyButton :value="p.hex" size="xs" variant="ghost" />
        </div>
      </div>
    </VCard>

    <!-- Typography, Radius & Shadows -->
    <div class="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <VCard title="Typography Scale" subtitle="Plus Jakarta Sans UI + JetBrains Mono tabular numerals">
        <div class="space-y-3">
          <div class="border-b pb-2.5" style="border-color: var(--border-color)">
            <VBadge variant="neutral">Display · 24px / 700</VBadge>
            <p class="mt-1 text-2xl font-bold tracking-tight">Enterprise Control Plane</p>
          </div>
          <div class="border-b pb-2.5" style="border-color: var(--border-color)">
            <VBadge variant="neutral">Heading · 15px / 600</VBadge>
            <p class="mt-1 text-[15px] font-semibold tracking-tight">Metered Usage &amp; API Quotas</p>
          </div>
          <div class="border-b pb-2.5" style="border-color: var(--border-color)">
            <VBadge variant="neutral">Body · 12px / 400</VBadge>
            <p class="mt-1 text-xs leading-relaxed" style="color: var(--text-secondary)">
              Consistent 1px hairlines, subtle elevation, and zero visual clutter across Vue 3 and Svelte 5.
            </p>
          </div>
          <div>
            <VBadge variant="primary">Tabular Mono · JetBrains Mono</VBadge>
            <p class="font-mono-num mt-1 text-sm font-semibold">Rp 48.250.000 · 99.98% · 12.4ms</p>
          </div>
        </div>
      </VCard>

      <VCard title="Radius & Elevation" subtitle="Border radius tokens and layered shadow presets">
        <div class="space-y-4">
          <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div
              v-for="r in radii"
              :key="r.label"
              class="flex h-16 items-center justify-center border text-center font-mono text-[11px]"
              :style="{
                borderRadius: r.css,
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg-subtle)'
              }"
            >
              {{ r.label }}
            </div>
          </div>
          <div class="grid grid-cols-2 gap-3">
            <div
              v-for="sh in shadows"
              :key="sh.label"
              class="flex h-14 items-center justify-center rounded-lg border font-mono text-[11px]"
              :style="{
                boxShadow: sh.css,
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-card)'
              }"
            >
              {{ sh.label }}
            </div>
          </div>
        </div>
      </VCard>
    </div>
  </div>
</template>

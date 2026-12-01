<script setup lang="ts">
import { Command } from '@lucide/vue';

withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    brandLabel?: string;
    maxWidth?: 'sm' | 'md';
  }>(),
  { subtitle: '', brandLabel: 'Vexa Studio', maxWidth: 'md' }
);
</script>

<template>
  <div
    class="flex min-h-screen items-center justify-center p-6"
    style="
      background-color: var(--bg-body);
      color: var(--text-primary);
      background-image: radial-gradient(
        circle,
        color-mix(in srgb, var(--border-strong) 40%, transparent) 1px,
        transparent 1px
      );
      background-size: 24px 24px;
    "
  >
    <div
      class="vexa-page-enter vexa-card w-full space-y-6 p-8"
      :class="maxWidth === 'sm' ? 'max-w-sm' : 'max-w-md'"
    >
      <div class="flex items-center gap-2.5">
        <div
          class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
          style="
            background: var(--primary);
            color: var(--primary-foreground);
            box-shadow: var(--shadow-primary);
          "
        >
          <slot name="logo-icon">
            <Command :size="18" />
          </slot>
        </div>
        <span class="text-base font-bold tracking-tight">{{ brandLabel }}</span>
      </div>

      <div>
        <h1 class="text-xl font-bold tracking-tight">{{ title }}</h1>
        <p v-if="subtitle" class="mt-1 text-xs leading-relaxed" style="color: var(--text-muted)">
          {{ subtitle }}
        </p>
      </div>

      <slot />

      <div v-if="$slots.footer" class="pt-1 text-center text-xs" style="color: var(--text-secondary)">
        <slot name="footer" />
      </div>
    </div>
  </div>
</template>

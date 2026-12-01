<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    interactive?: boolean;
    hero?: boolean;
    padding?: 'none' | 'sm' | 'md';
  }>(),
  { title: '', subtitle: '', interactive: false, hero: false, padding: 'md' }
);

const surfaceClass = computed(() => {
  if (props.hero) return 'vexa-card-hero';
  if (props.interactive) return 'vexa-card-interactive';
  return 'vexa-card';
});

const padClass = computed(() => {
  if (props.padding === 'none') return 'overflow-hidden';
  if (props.padding === 'sm') return 'p-4';
  return 'p-5';
});
</script>

<template>
  <div :class="[surfaceClass, padClass]">
    <div
      v-if="title || $slots.actions"
      class="mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
      style="border-color: color-mix(in srgb, var(--border-color) 85%, transparent)"
    >
      <div>
        <h2 v-if="title" class="text-sm font-semibold tracking-tight">{{ title }}</h2>
        <p v-if="subtitle" class="mt-0.5 text-xs" style="color: var(--text-muted)">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.actions" class="flex items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
    <slot />
  </div>
</template>

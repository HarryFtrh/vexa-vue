<script setup lang="ts">
import { computed } from 'vue';
import type { ClassValue } from 'clsx';
import { cn } from '@/utils/cn';

const props = withDefaults(
  defineProps<{
    title?: string;
    subtitle?: string;
    interactive?: boolean;
    hero?: boolean;
    padding?: 'none' | 'sm' | 'md';
    class?: ClassValue;
  }>(),
  { title: '', subtitle: '', interactive: false, hero: false, padding: 'md', class: undefined }
);

const cardClass = computed(() => {
  const surfaceClass = props.hero
    ? 'vexa-card-hero'
    : props.interactive
      ? 'vexa-card-interactive'
      : 'vexa-card';
  const padClass =
    props.padding === 'none' ? 'overflow-hidden' : props.padding === 'sm' ? 'p-4' : 'p-5 sm:p-6';
  return cn(surfaceClass, padClass, props.class);
});
</script>

<template>
  <div :class="cardClass">
    <div
      v-if="title || $slots.actions"
      class="border-border/60 mb-4 flex flex-wrap items-center justify-between gap-2 border-b pb-3.5"
    >
      <div>
        <h2 v-if="title" class="text-foreground text-[15px] font-semibold tracking-tight">{{ title }}</h2>
        <p v-if="subtitle" class="text-muted mt-0.5 text-xs">{{ subtitle }}</p>
      </div>
      <div v-if="$slots.actions" class="flex max-w-full flex-wrap items-center gap-2">
        <slot name="actions" />
      </div>
    </div>
    <slot />
  </div>
</template>

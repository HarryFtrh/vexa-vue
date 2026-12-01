<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    initials: string;
    color?: string;
    size?: 'xs' | 'sm' | 'md' | 'lg';
    shape?: 'rounded' | 'circle';
    ring?: boolean;
  }>(),
  { color: 'var(--primary)', size: 'md', shape: 'rounded', ring: false }
);

const sizeClass = computed(() => {
  if (props.size === 'xs') return 'h-5 w-5 text-[9px]';
  if (props.size === 'sm') return 'h-6 w-6 text-[10px]';
  if (props.size === 'lg') return 'h-10 w-10 text-xs';
  return 'h-8 w-8 text-[11px]';
});
</script>

<template>
  <span
    class="inline-flex shrink-0 items-center justify-center font-mono font-bold text-white shadow-xs"
    :class="[sizeClass, shape === 'circle' ? 'rounded-full' : 'rounded-md', ring ? 'ring-2' : '']"
    :style="{
      backgroundColor: color,
      ...(ring ? { '--tw-ring-color': 'var(--bg-card)' } : {})
    }"
  >
    {{ initials }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
    solid?: boolean;
    dot?: boolean;
  }>(),
  { variant: 'primary', solid: false, dot: false }
);

const styleObj = computed(() => {
  if (props.variant === 'neutral') {
    return {
      backgroundColor: 'var(--bg-subtle)',
      color: 'var(--text-secondary)',
      border: '1px solid var(--border-color)'
    };
  }
  if (props.solid) {
    return { backgroundColor: `var(--${props.variant})`, color: 'var(--primary-foreground)' };
  }
  return {
    backgroundColor: `var(--${props.variant}-soft)`,
    color: `var(--${props.variant})`,
    border: `1px solid color-mix(in srgb, var(--${props.variant}) 24%, transparent)`
  };
});
</script>

<template>
  <span
    class="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] leading-4 font-medium whitespace-nowrap"
    :style="styleObj"
  >
    <span v-if="dot" class="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-85" />
    <slot />
  </span>
</template>

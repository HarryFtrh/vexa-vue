<script setup lang="ts">
import { computed } from 'vue';
import type { ClassValue } from 'clsx';
import { Loader2 } from '@lucide/vue';
import { cn } from '@/utils/cn';

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'xs' | 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    disabled?: boolean;
    block?: boolean;
    class?: ClassValue;
  }>(),
  {
    variant: 'primary',
    size: 'sm',
    type: 'button',
    loading: false,
    disabled: false,
    block: false,
    class: undefined
  }
);

const sizeClass = computed(() => {
  if (props.size === 'xs') return 'px-2.5 py-1 text-2xs gap-1';
  if (props.size === 'md') return 'px-4 py-2 text-xs gap-1.5';
  if (props.size === 'lg') return 'px-4 py-2.5 text-sm gap-2';
  return 'px-3.5 py-1.5 text-xs gap-1.5';
});

const variantClass = computed(() => {
  if (props.variant === 'primary') return 'vexa-btn-primary';
  if (props.variant === 'secondary') {
    return 'vexa-table-row border border-border bg-card text-foreground shadow-subtle';
  }
  if (props.variant === 'danger') {
    return 'border border-danger/30 bg-danger-soft text-danger hover:opacity-85';
  }
  return 'vexa-table-row text-secondary';
});

const buttonClass = computed(() =>
  cn(
    'vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center justify-center rounded-md font-semibold whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-50',
    sizeClass.value,
    variantClass.value,
    props.block && 'w-full',
    props.class
  )
);
</script>

<template>
  <button :type="type" :disabled="disabled || loading" :class="buttonClass">
    <Loader2 v-if="loading" :size="13" class="animate-spin" />
    <slot />
  </button>
</template>

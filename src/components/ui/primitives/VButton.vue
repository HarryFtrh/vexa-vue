<script setup lang="ts">
import { computed } from 'vue';
import type { ClassValue } from 'clsx';
import { Check, Loader2, X } from '@lucide/vue';
import { cn } from '@/utils/cn';

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'xs' | 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    state?: 'idle' | 'loading' | 'success' | 'error';
    stateLabel?: string;
    disabled?: boolean;
    block?: boolean;
    class?: ClassValue;
  }>(),
  {
    variant: 'primary',
    size: 'sm',
    type: 'button',
    loading: false,
    state: 'idle',
    stateLabel: '',
    disabled: false,
    block: false,
    class: undefined
  }
);

const isLoading = computed(() => props.loading || props.state === 'loading');

const sizeClass = computed(() => {
  if (props.size === 'xs') return 'h-7 px-2.5 text-2xs gap-1';
  if (props.size === 'md') return 'h-9 px-4 text-xs gap-1.5';
  if (props.size === 'lg') return 'h-11 px-5 text-sm gap-2';
  return 'h-8 px-3.5 text-xs gap-1.5';
});

const variantClass = computed(() => {
  if (props.state === 'success') {
    return 'border border-success/30 bg-success-soft text-success';
  }
  if (props.state === 'error') {
    return 'border border-danger/30 bg-danger-soft text-danger';
  }
  if (props.variant === 'primary') return 'vexa-btn-primary';
  if (props.variant === 'secondary') {
    return 'border border-border/90 bg-card text-foreground shadow-subtle hover:bg-subtle hover:border-border-strong';
  }
  if (props.variant === 'danger') {
    return 'border border-danger/30 bg-danger-soft text-danger hover:opacity-85';
  }
  return 'text-secondary hover:bg-subtle hover:text-foreground';
});

const buttonClass = computed(() =>
  cn(
    'vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center justify-center font-semibold whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50',
    props.size === 'lg' ? 'rounded-xl' : 'rounded-lg',
    sizeClass.value,
    variantClass.value,
    props.block && 'w-full',
    props.class
  )
);
</script>

<template>
  <button :type="type" :disabled="disabled || isLoading" :class="buttonClass">
    <Loader2 v-if="isLoading" :size="13" class="animate-spin" />
    <Check v-else-if="state === 'success'" :size="13" :stroke-width="2.5" />
    <X v-else-if="state === 'error'" :size="13" :stroke-width="2.5" />
    <template v-if="state !== 'idle' && stateLabel">{{ stateLabel }}</template>
    <slot v-else />
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Loader2 } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
    size?: 'xs' | 'sm' | 'md' | 'lg';
    type?: 'button' | 'submit' | 'reset';
    loading?: boolean;
    disabled?: boolean;
    block?: boolean;
  }>(),
  { variant: 'primary', size: 'sm', type: 'button', loading: false, disabled: false, block: false }
);

const sizeClass = computed(() => {
  if (props.size === 'xs') return 'px-2.5 py-1 text-[11px] gap-1';
  if (props.size === 'md') return 'px-4 py-2 text-xs gap-1.5';
  if (props.size === 'lg') return 'px-4 py-2.5 text-sm gap-2';
  return 'px-3.5 py-1.5 text-xs gap-1.5';
});

const variantClass = computed(() => {
  if (props.variant === 'primary') return 'vexa-btn-primary';
  if (props.variant === 'secondary') return 'vexa-table-row border';
  if (props.variant === 'danger') return 'border hover:opacity-85';
  return 'vexa-table-row';
});

const variantStyle = computed(() => {
  if (props.variant === 'secondary') {
    return {
      borderColor: 'var(--border-color)',
      backgroundColor: 'var(--bg-card)',
      color: 'var(--text-primary)',
      boxShadow: 'var(--shadow-xs)'
    };
  }
  if (props.variant === 'danger') {
    return {
      borderColor: 'color-mix(in srgb, var(--danger) 28%, transparent)',
      backgroundColor: 'var(--danger-soft)',
      color: 'var(--danger)'
    };
  }
  if (props.variant === 'ghost') {
    return { color: 'var(--text-secondary)' };
  }
  return {};
});
</script>

<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="vexa-btn-press vexa-focus-ring inline-flex cursor-pointer items-center justify-center rounded-md font-semibold disabled:cursor-not-allowed disabled:opacity-50"
    :class="[sizeClass, variantClass, block ? 'w-full' : '']"
    :style="variantStyle"
  >
    <Loader2 v-if="loading" :size="13" class="animate-spin" />
    <slot />
  </button>
</template>

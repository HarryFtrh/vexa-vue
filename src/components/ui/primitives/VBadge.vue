<script setup lang="ts">
import { computed } from 'vue';
import type { ClassValue } from 'clsx';
import { cn } from '@/utils/cn';

type BadgeVariant = 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';

const props = withDefaults(
  defineProps<{
    variant?: BadgeVariant;
    solid?: boolean;
    dot?: boolean;
    class?: ClassValue;
  }>(),
  { variant: 'primary', solid: false, dot: false, class: undefined }
);

const SOLID_CLASSES: Record<Exclude<BadgeVariant, 'neutral'>, string> = {
  primary: 'bg-primary text-primary-foreground',
  success: 'bg-success text-primary-foreground',
  warning: 'bg-warning text-primary-foreground',
  danger: 'bg-danger text-primary-foreground',
  info: 'bg-info text-primary-foreground'
};

const SOFT_CLASSES: Record<Exclude<BadgeVariant, 'neutral'>, string> = {
  primary: 'border border-primary/25 bg-primary-soft text-primary',
  success: 'border border-success/25 bg-success-soft text-success',
  warning: 'border border-warning/25 bg-warning-soft text-warning',
  danger: 'border border-danger/25 bg-danger-soft text-danger',
  info: 'border border-info/25 bg-info-soft text-info'
};

const badgeClass = computed(() => {
  const variantClass =
    props.variant === 'neutral'
      ? 'border border-border bg-subtle text-secondary'
      : props.solid
        ? SOLID_CLASSES[props.variant]
        : SOFT_CLASSES[props.variant];
  return cn(
    'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-2xs leading-4 font-medium whitespace-nowrap',
    variantClass,
    props.class
  );
});
</script>

<template>
  <span :class="badgeClass">
    <span v-if="dot" class="h-1.5 w-1.5 shrink-0 rounded-full bg-current opacity-85" />
    <slot />
  </span>
</template>

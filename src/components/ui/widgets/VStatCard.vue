<script setup lang="ts">
import { computed } from 'vue';
import VBadge from '@/components/ui/primitives/VBadge.vue';
import { ArrowUpRight, ArrowDownRight } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    subtitle?: string;
    delta?: string;
    trend?: 'up' | 'down';
    hero?: boolean;
    tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  }>(),
  { subtitle: '', delta: '', trend: 'up', hero: false, tone: 'primary' }
);

const toneClassMap: Record<'primary' | 'success' | 'warning' | 'danger' | 'info', string> = {
  primary: 'bg-primary-soft text-primary border border-primary/25',
  success: 'bg-success-soft text-success border border-success/25',
  warning: 'bg-warning-soft text-warning border border-warning/25',
  danger: 'bg-danger-soft text-danger border border-danger/25',
  info: 'bg-info-soft text-info border border-info/25'
};

const iconClass = computed(() =>
  props.hero ? 'bg-primary-gradient text-primary-foreground shadow-brand' : toneClassMap[props.tone]
);

const onMove = (e: MouseEvent) => {
  const el = e.currentTarget as HTMLElement;
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
};
</script>

<template>
  <div :class="hero ? 'vexa-card-hero p-5' : 'vexa-card-interactive p-5'" @mousemove="onMove">
    <div class="flex items-center justify-between gap-2">
      <div class="flex min-w-0 items-center gap-2">
        <span
          v-if="$slots.icon"
          class="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
          :class="iconClass"
        >
          <slot name="icon" />
        </span>
        <span class="text-secondary truncate text-xs font-medium">{{ label }}</span>
      </div>
      <VBadge v-if="delta" :variant="trend === 'down' ? 'danger' : 'success'">
        <span class="inline-flex items-center gap-0.5">
          <ArrowDownRight v-if="trend === 'down'" :size="11" />
          <ArrowUpRight v-else :size="11" />
          {{ delta }}
        </span>
      </VBadge>
    </div>
    <p class="font-mono-num mt-3.5 text-2xl font-bold tracking-tight">{{ value }}</p>
    <p v-if="subtitle" class="text-muted mt-1 text-[11px]">{{ subtitle }}</p>
  </div>
</template>

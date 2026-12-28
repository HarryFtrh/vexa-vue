<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    label: string;
    value: string | number;
    subtitle?: string;
    delta?: string;
    trend?: 'up' | 'down';
    hero?: boolean;
    tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
    sparkline?: number[];
  }>(),
  { subtitle: '', delta: '', trend: 'up', hero: false, tone: 'primary', sparkline: undefined }
);

const toneClassMap: Record<'primary' | 'success' | 'warning' | 'danger' | 'info', string> = {
  primary: 'bg-primary-soft text-primary',
  success: 'bg-success-soft text-success',
  warning: 'bg-warning-soft text-warning',
  danger: 'bg-danger-soft text-danger',
  info: 'bg-info-soft text-info'
};

const iconClass = computed(() =>
  props.hero ? 'bg-primary-gradient text-primary-foreground shadow-brand' : toneClassMap[props.tone]
);

const sparkPath = computed(() => {
  if (props.sparkline && props.sparkline.length >= 2) {
    const pts = props.sparkline;
    const min = Math.min(...pts);
    const max = Math.max(...pts);
    const range = max - min;
    const step = 68 / (pts.length - 1);
    return pts
      .map((v, i) => {
        const x = +(2 + i * step).toFixed(1);
        const y = range === 0 ? 14 : +(24 - ((v - min) / range) * 20).toFixed(1);
        return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
      })
      .join(' ');
  }

  if (!/^[+-]/.test(props.delta.trim())) return '';

  const base = props.trend === 'down' ? [6, 9, 8, 15, 13, 20, 24] : [22, 19, 21, 13, 15, 7, 4];
  const seed = props.label.length % 3;
  const pts = base.map((y, i) => {
    if (i === 0 || i === base.length - 1) return y;
    const offset = ((i + seed) % 3) - 1;
    return Math.min(24, Math.max(4, y + offset * 1.5));
  });
  const step = 68 / (pts.length - 1);
  return pts.map((y, i) => `${i === 0 ? 'M' : 'L'}${+(2 + i * step).toFixed(1)} ${+y.toFixed(1)}`).join(' ');
});
</script>

<template>
  <div :class="hero ? 'vexa-card-hero p-5' : 'vexa-card-interactive p-5'">
    <div class="flex items-center justify-between gap-3">
      <span class="text-secondary truncate text-xs font-medium">{{ label }}</span>
      <span
        v-if="$slots.icon"
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
        :class="iconClass"
      >
        <slot name="icon" />
      </span>
    </div>
    <div class="mt-3 flex items-end justify-between gap-3">
      <div class="min-w-0">
        <p class="font-mono-num text-foreground text-2xl leading-none font-bold tracking-tight">
          {{ value }}
        </p>
        <p v-if="delta || subtitle" class="mt-2 flex items-center gap-1.5 text-xs">
          <span
            v-if="delta"
            class="font-mono-num shrink-0 font-semibold"
            :class="trend === 'down' ? 'text-danger' : 'text-success'"
          >
            {{ delta }}
          </span>
          <span v-if="subtitle" class="text-muted truncate">{{ subtitle }}</span>
        </p>
      </div>
      <svg
        v-if="sparkPath"
        width="72"
        height="28"
        viewBox="0 0 72 28"
        fill="none"
        class="shrink-0"
        aria-hidden="true"
      >
        <path
          :d="sparkPath"
          :stroke="trend === 'down' ? 'var(--danger)' : 'var(--success)'"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

type ProgressTone = 'primary' | 'success' | 'warning' | 'danger' | 'info';

interface ProgressSegment {
  value: number;
  tone?: ProgressTone;
  label?: string;
}

const props = withDefaults(
  defineProps<{
    value?: number;
    max?: number;
    label?: string;
    showValue?: boolean;
    tone?: ProgressTone;
    size?: 'sm' | 'md' | 'lg';
    variant?: 'linear' | 'circular';
    indeterminate?: boolean;
    segments?: ProgressSegment[];
    ringSize?: number;
    strokeWidth?: number;
  }>(),
  {
    value: 0,
    max: 100,
    label: '',
    showValue: false,
    tone: 'primary',
    size: 'sm',
    variant: 'linear',
    indeterminate: false,
    segments: undefined,
    ringSize: 64,
    strokeWidth: 6
  }
);

const pct = computed(() => {
  const safeMax = props.max > 0 ? props.max : 100;
  return Math.round(Math.min(100, Math.max(0, (props.value / safeMax) * 100)));
});

const heightClass = computed(() => {
  if (props.size === 'lg') return 'h-3';
  if (props.size === 'md') return 'h-2';
  return 'h-1.5';
});

const normalizedSegments = computed(() => {
  if (!props.segments?.length) return [];
  const total = props.max > 0 ? props.max : 100;
  return props.segments.map((s) => ({
    ...s,
    tone: s.tone ?? 'primary',
    widthPct: Math.min(100, Math.max(0, (s.value / total) * 100))
  }));
});

const radius = computed(() => (props.ringSize - props.strokeWidth) / 2);
const circumference = computed(() => 2 * Math.PI * radius.value);
const dashOffset = computed(() => circumference.value * (1 - pct.value / 100));
</script>

<template>
  <!-- Circular Ring Progress -->
  <div v-if="variant === 'circular'" class="inline-flex flex-col items-center gap-1.5">
    <div
      class="relative inline-flex items-center justify-center"
      :style="{ width: `${ringSize}px`, height: `${ringSize}px` }"
      role="progressbar"
      :aria-valuenow="indeterminate ? undefined : pct"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <svg
        :width="ringSize"
        :height="ringSize"
        :viewBox="`0 0 ${ringSize} ${ringSize}`"
        class="-rotate-90"
        :class="indeterminate ? 'animate-spin' : ''"
      >
        <circle
          :cx="ringSize / 2"
          :cy="ringSize / 2"
          :r="radius"
          fill="none"
          :stroke-width="strokeWidth"
          style="stroke: var(--bg-subtle)"
        />
        <circle
          :cx="ringSize / 2"
          :cy="ringSize / 2"
          :r="radius"
          fill="none"
          stroke-linecap="round"
          :stroke-width="strokeWidth"
          :stroke-dasharray="circumference"
          :stroke-dashoffset="indeterminate ? circumference * 0.72 : dashOffset"
          class="transition-[stroke-dashoffset] duration-300"
          :style="{ stroke: `var(--${tone})` }"
        />
      </svg>
      <span
        v-if="showValue && !indeterminate"
        class="font-mono-num absolute text-[11px] font-semibold"
        style="color: var(--text-primary)"
      >
        {{ pct }}%
      </span>
    </div>
    <span v-if="label" class="text-[11px] font-medium" style="color: var(--text-secondary)">
      {{ label }}
    </span>
  </div>

  <!-- Linear / Multi-Segment / Indeterminate Progress -->
  <div v-else class="w-full">
    <div
      v-if="label || (showValue && !indeterminate)"
      class="mb-1.5 flex items-center justify-between text-xs"
    >
      <span v-if="label" class="font-medium" style="color: var(--text-secondary)">{{ label }}</span>
      <span
        v-if="showValue && !indeterminate && !normalizedSegments.length"
        class="font-mono-num text-[11px] font-semibold"
        :style="{ color: `var(--${tone})` }"
      >
        {{ pct }}%
      </span>
    </div>

    <div
      class="relative w-full overflow-hidden rounded-full"
      :class="heightClass"
      style="background-color: var(--bg-subtle)"
      role="progressbar"
      :aria-valuenow="indeterminate ? undefined : pct"
      aria-valuemin="0"
      aria-valuemax="100"
    >
      <!-- Multi-Segment Stacked Bar -->
      <div v-if="normalizedSegments.length" class="flex h-full w-full gap-[2px]">
        <div
          v-for="(seg, idx) in normalizedSegments"
          :key="`${seg.label ?? seg.tone}-${idx}`"
          class="h-full transition-all duration-300 first:rounded-l-full last:rounded-r-full"
          :style="{ width: `${seg.widthPct}%`, backgroundColor: `var(--${seg.tone})` }"
          :title="seg.label ? `${seg.label}: ${seg.value}%` : undefined"
        />
      </div>

      <!-- Indeterminate Loading Bar -->
      <div
        v-else-if="indeterminate"
        class="vexa-progress-indeterminate h-full rounded-full"
        :style="{ backgroundColor: `var(--${tone})` }"
      />

      <!-- Standard Linear Fill -->
      <div
        v-else
        class="h-full rounded-full transition-all duration-300"
        :class="tone === 'primary' ? 'vexa-progress-fill' : ''"
        :style="{
          width: `${pct}%`,
          ...(tone !== 'primary' ? { backgroundColor: `var(--${tone})` } : {})
        }"
      />
    </div>

    <!-- Optional Legend for Multi-Segment -->
    <div
      v-if="normalizedSegments.some((s) => s.label)"
      class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]"
      style="color: var(--text-muted)"
    >
      <span
        v-for="(seg, idx) in normalizedSegments"
        :key="`leg-${idx}`"
        class="inline-flex items-center gap-1.5"
      >
        <span class="h-2 w-2 rounded-full" :style="{ backgroundColor: `var(--${seg.tone})` }" />
        <span>{{ seg.label }}</span>
        <span class="font-mono-num font-medium" style="color: var(--text-secondary)">{{ seg.value }}%</span>
      </span>
    </div>
  </div>
</template>

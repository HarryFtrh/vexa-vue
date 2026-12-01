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

const iconStyle = computed(() => {
  if (props.hero) {
    return {
      background: 'var(--primary-gradient)',
      color: 'var(--primary-foreground)',
      boxShadow: 'var(--shadow-primary)'
    };
  }
  return {
    backgroundColor: `var(--${props.tone}-soft)`,
    color: `var(--${props.tone})`,
    border: `1px solid color-mix(in srgb, var(--${props.tone}) 26%, transparent)`
  };
});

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
          :style="iconStyle"
        >
          <slot name="icon" />
        </span>
        <span class="truncate text-xs font-medium" style="color: var(--text-secondary)">{{ label }}</span>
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
    <p v-if="subtitle" class="mt-1 text-[11px]" style="color: var(--text-muted)">{{ subtitle }}</p>
  </div>
</template>

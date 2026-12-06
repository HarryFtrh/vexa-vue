<script setup lang="ts">
import { computed } from 'vue';
import type { ClassValue } from 'clsx';
import { AlertCircle, CheckCircle2, Cloud, Loader2, WifiOff } from '@lucide/vue';
import { cn } from '@/utils/cn';

export type StatusBarState = 'idle' | 'saving' | 'saved' | 'error' | 'offline';

const props = withDefaults(
  defineProps<{
    status: StatusBarState;
    label?: string;
    timestamp?: string;
    class?: ClassValue;
  }>(),
  {
    label: '',
    timestamp: '',
    class: undefined
  }
);

const DEFAULT_LABELS: Record<StatusBarState, string> = {
  idle: 'Ready',
  saving: 'Saving changes...',
  saved: 'All changes saved',
  error: 'Failed to save changes',
  offline: 'Offline — changes queued locally'
};

const TONE_CLASSES: Record<StatusBarState, string> = {
  idle: 'border-border bg-subtle text-secondary',
  saving: 'border-primary/25 bg-primary-soft text-primary',
  saved: 'border-success/25 bg-success-soft text-success',
  error: 'border-danger/28 bg-danger-soft text-danger',
  offline: 'border-warning/28 bg-warning-soft text-warning'
};

const resolvedLabel = computed(() => props.label || DEFAULT_LABELS[props.status]);
const barClass = computed(() =>
  cn(
    'flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3 py-2 text-xs transition-colors',
    TONE_CLASSES[props.status],
    props.class
  )
);
</script>

<template>
  <div role="status" aria-live="polite" :class="barClass">
    <div class="flex min-w-0 items-center gap-2 font-medium">
      <Loader2 v-if="status === 'saving'" :size="14" class="shrink-0 animate-spin" />
      <CheckCircle2 v-else-if="status === 'saved'" :size="14" class="shrink-0" />
      <AlertCircle v-else-if="status === 'error'" :size="14" class="shrink-0" />
      <WifiOff v-else-if="status === 'offline'" :size="14" class="shrink-0" />
      <Cloud v-else :size="14" class="shrink-0 opacity-70" />
      <span class="truncate">{{ resolvedLabel }}</span>
      <span v-if="timestamp" class="font-mono text-[11px] opacity-75">· {{ timestamp }}</span>
    </div>
    <div v-if="$slots.actions" class="flex shrink-0 items-center gap-1.5">
      <slot name="actions" />
    </div>
  </div>
</template>

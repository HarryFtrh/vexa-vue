<script setup lang="ts">
import { Check, Lock } from '@lucide/vue';

export interface DocWorkflowStep {
  key: string;
  label: string;
}

const props = withDefaults(
  defineProps<{
    steps: DocWorkflowStep[];
    currentStep: string;
    docNumber?: string;
    lockedPeriod?: boolean;
    voided?: boolean;
  }>(),
  {
    docNumber: '',
    lockedPeriod: false,
    voided: false
  }
);

function stepState(index: number): 'done' | 'current' | 'upcoming' {
  const currentIdx = props.steps.findIndex((s) => s.key === props.currentStep);
  if (currentIdx < 0) return 'upcoming';
  if (index < currentIdx) return 'done';
  if (index === currentIdx) return 'current';
  return 'upcoming';
}
</script>

<template>
  <div
    class="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-3"
  >
    <div class="flex flex-wrap items-center gap-2">
      <span
        v-if="docNumber"
        class="mr-1 rounded bg-[var(--bg-subtle)] px-2 py-0.5 font-mono text-xs font-semibold text-[var(--text-primary)]"
      >
        {{ docNumber }}
      </span>
      <span
        v-if="lockedPeriod"
        class="inline-flex items-center gap-1 rounded bg-[var(--warning-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--warning)]"
      >
        <Lock class="h-3 w-3" />
        Period Locked
      </span>
      <span
        v-if="voided"
        class="rounded bg-[var(--danger-soft)] px-2 py-0.5 text-[11px] font-semibold text-[var(--danger)]"
      >
        VOID
      </span>

      <ol class="flex flex-wrap items-center gap-1.5">
        <li v-for="(step, idx) in steps" :key="step.key" class="flex items-center gap-1.5 text-xs">
          <span
            class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium transition-colors"
            :class="{
              'bg-[var(--success-soft)] text-[var(--success)]': stepState(idx) === 'done',
              'bg-[var(--primary)] text-[var(--primary-foreground)]': stepState(idx) === 'current' && !voided,
              'bg-[var(--bg-subtle)] text-[var(--text-muted)]': stepState(idx) === 'upcoming' || voided
            }"
          >
            <Check v-if="stepState(idx) === 'done'" class="h-3 w-3" />
            {{ step.label }}
          </span>
          <span v-if="idx < steps.length - 1" class="text-[var(--text-muted)]">/</span>
        </li>
      </ol>
    </div>

    <div class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>

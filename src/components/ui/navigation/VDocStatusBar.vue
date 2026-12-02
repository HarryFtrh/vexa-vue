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
    class="border-border bg-card flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-3"
  >
    <div class="flex flex-wrap items-center gap-2">
      <span
        v-if="docNumber"
        class="bg-subtle text-foreground mr-1 rounded px-2 py-0.5 font-mono text-xs font-semibold"
      >
        {{ docNumber }}
      </span>
      <span
        v-if="lockedPeriod"
        class="bg-warning-soft text-warning inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-semibold"
      >
        <Lock class="h-3 w-3" />
        Period Locked
      </span>
      <span v-if="voided" class="bg-danger-soft text-danger rounded px-2 py-0.5 text-[11px] font-semibold">
        VOID
      </span>

      <ol class="flex flex-wrap items-center gap-1.5">
        <li v-for="(step, idx) in steps" :key="step.key" class="flex items-center gap-1.5 text-xs">
          <span
            class="inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-medium transition-colors"
            :class="{
              'bg-success-soft text-success': stepState(idx) === 'done',
              'bg-primary text-primary-foreground': stepState(idx) === 'current' && !voided,
              'bg-subtle text-muted': stepState(idx) === 'upcoming' || voided
            }"
          >
            <Check v-if="stepState(idx) === 'done'" class="h-3 w-3" />
            {{ step.label }}
          </span>
          <span v-if="idx < steps.length - 1" class="text-muted">/</span>
        </li>
      </ol>
    </div>

    <div class="flex items-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: number;
    min?: number;
    max?: number;
    step?: number;
    label?: string;
    prefix?: string;
    suffix?: string;
    disabled?: boolean;
  }>(),
  { label: '', min: 0, max: 100, step: 1, prefix: '', suffix: '', disabled: false }
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

const pct = computed(() => {
  const span = Math.max(1, props.max - props.min);
  return Math.min(100, Math.max(0, ((props.modelValue - props.min) / span) * 100));
});
</script>

<template>
  <div class="space-y-1.5">
    <div v-if="label" class="flex items-center justify-between text-xs">
      <span class="text-secondary font-medium">{{ label }}</span>
      <span class="font-mono-num text-foreground font-semibold">
        {{ prefix }}{{ modelValue }}{{ suffix }}
      </span>
    </div>
    <div class="relative flex items-center py-1">
      <div class="bg-subtle h-1.5 w-full overflow-hidden rounded-full">
        <div
          class="h-full rounded-full transition-all"
          :style="{ width: `${pct}%`, backgroundColor: 'var(--primary)' }"
        />
      </div>
      <input
        type="range"
        :min="min"
        :max="max"
        :step="step"
        :value="modelValue"
        :disabled="disabled"
        class="absolute inset-0 h-full w-full cursor-pointer opacity-0 disabled:cursor-not-allowed"
        @input="emit('update:modelValue', Number(($event.target as HTMLInputElement).value))"
      />
      <span
        class="pointer-events-none absolute h-3.5 w-3.5 -translate-x-1/2 rounded-full border-2 shadow-sm transition-all"
        :style="{
          left: `${pct}%`,
          backgroundColor: 'var(--bg-card)',
          borderColor: 'var(--primary)'
        }"
      />
    </div>
  </div>
</template>

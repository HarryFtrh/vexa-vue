<script setup lang="ts">
import { Minus, Plus } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    modelValue: number;
    label?: string;
    min?: number;
    max?: number;
    step?: number;
    prefix?: string;
    suffix?: string;
    disabled?: boolean;
  }>(),
  { label: '', min: 0, max: Number.MAX_SAFE_INTEGER, step: 1, prefix: '', suffix: '', disabled: false }
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

const clamp = (n: number) => Math.min(props.max, Math.max(props.min, n));

const dec = () => {
  if (props.disabled) return;
  emit('update:modelValue', clamp(Number((props.modelValue - props.step).toFixed(4))));
};

const inc = () => {
  if (props.disabled) return;
  emit('update:modelValue', clamp(Number((props.modelValue + props.step).toFixed(4))));
};

const onInput = (e: Event) => {
  const val = Number((e.target as HTMLInputElement).value);
  if (!Number.isNaN(val)) emit('update:modelValue', clamp(val));
};
</script>

<template>
  <div class="space-y-1.5">
    <label v-if="label" class="text-secondary block text-xs font-medium">
      {{ label }}
    </label>
    <div class="border-border bg-card flex items-center overflow-hidden rounded-lg border">
      <button
        type="button"
        :disabled="disabled || modelValue <= min"
        class="border-border text-secondary flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center border-r transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35"
        aria-label="Decrease"
        @click="dec"
      >
        <Minus :size="13" />
      </button>
      <div class="flex flex-1 items-center gap-1 px-2.5">
        <span v-if="prefix" class="text-muted font-mono text-xs">{{ prefix }}</span>
        <input
          type="number"
          :value="modelValue"
          :min="min"
          :max="max"
          :step="step"
          :disabled="disabled"
          class="font-mono-num text-foreground w-full bg-transparent text-center text-xs font-semibold outline-none"
          @input="onInput"
        />
        <span v-if="suffix" class="text-muted font-mono text-xs">{{ suffix }}</span>
      </div>
      <button
        type="button"
        :disabled="disabled || modelValue >= max"
        class="border-border text-secondary flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center border-l transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35"
        aria-label="Increase"
        @click="inc"
      >
        <Plus :size="13" />
      </button>
    </div>
  </div>
</template>

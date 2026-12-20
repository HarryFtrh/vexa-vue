<script setup lang="ts">
import { computed, ref } from 'vue';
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
    error?: string;
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    id?: string;
  }>(),
  {
    label: '',
    min: 0,
    max: Number.MAX_SAFE_INTEGER,
    step: 1,
    prefix: '',
    suffix: '',
    error: '',
    required: false,
    disabled: false,
    floating: true,
    id: ''
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: number];
}>();

const focused = ref(false);
const useFloating = computed(() => props.floating && Boolean(props.label));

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
    <label
      v-if="!useFloating && label"
      :for="id || undefined"
      class="text-secondary block text-xs font-medium"
    >
      {{ label }}
      <span v-if="required" class="text-danger">*</span>
    </label>
    <div class="relative">
      <div
        class="bg-card flex items-center overflow-hidden rounded-lg border transition-colors"
        :class="error ? 'border-danger' : focused ? 'border-primary' : 'border-border'"
      >
        <button
          type="button"
          :disabled="disabled || modelValue <= min"
          class="border-border text-secondary flex w-8 shrink-0 cursor-pointer items-center justify-center border-r transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35"
          :class="useFloating ? 'h-[38px]' : 'h-9'"
          aria-label="Decrease"
          @click="dec"
        >
          <Minus :size="13" />
        </button>
        <div class="flex flex-1 items-center gap-1 px-2.5" :class="useFloating ? 'py-2.5' : 'py-2'">
          <span v-if="prefix" class="text-muted font-mono text-xs">{{ prefix }}</span>
          <input
            :id="id || undefined"
            type="number"
            :value="modelValue"
            :min="min"
            :max="max"
            :step="step"
            :required="required"
            :disabled="disabled"
            class="font-mono-num text-foreground w-full bg-transparent text-center text-xs font-semibold outline-none"
            @input="onInput"
            @focus="focused = true"
            @blur="focused = false"
          />
          <span v-if="suffix" class="text-muted font-mono text-xs">{{ suffix }}</span>
        </div>
        <button
          type="button"
          :disabled="disabled || modelValue >= max"
          class="border-border text-secondary flex w-8 shrink-0 cursor-pointer items-center justify-center border-l transition hover:opacity-75 disabled:cursor-not-allowed disabled:opacity-35"
          :class="useFloating ? 'h-[38px]' : 'h-9'"
          aria-label="Increase"
          @click="inc"
        >
          <Plus :size="13" />
        </button>
      </div>
      <label
        v-if="useFloating"
        :for="id || undefined"
        class="vexa-floating-label"
        data-floated="true"
        :data-focused="focused ? 'true' : 'false'"
        :data-error="error ? 'true' : 'false'"
      >
        {{ label }}
        <span v-if="required" class="text-danger">*</span>
      </label>
    </div>
    <p v-if="error" class="text-danger text-[11px] font-medium">{{ error }}</p>
  </div>
</template>

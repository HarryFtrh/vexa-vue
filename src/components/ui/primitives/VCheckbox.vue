<script setup lang="ts">
import { Check } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    label?: string;
    description?: string;
    disabled?: boolean;
  }>(),
  { label: '', description: '', disabled: false }
);

const emit = defineEmits<{ 'update:modelValue': [value: boolean] }>();

const toggle = () => {
  if (props.disabled) return;
  emit('update:modelValue', !props.modelValue);
};
</script>

<template>
  <label
    class="inline-flex items-start gap-2.5 select-none"
    :class="disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'"
  >
    <button
      type="button"
      role="checkbox"
      :aria-checked="modelValue"
      :disabled="disabled"
      class="vexa-btn-press vexa-focus-ring shadow-subtle mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border disabled:cursor-not-allowed"
      :class="
        modelValue ? 'border-primary bg-primary text-primary-foreground' : 'border-border-strong bg-input'
      "
      @click="toggle"
    >
      <Check v-if="modelValue" :size="11" :stroke-width="2.75" />
    </button>
    <span v-if="label || description" class="min-w-0 leading-tight">
      <span v-if="label" class="text-foreground block text-xs font-medium">
        {{ label }}
      </span>
      <span v-if="description" class="text-muted mt-0.5 block text-[11px]">
        {{ description }}
      </span>
    </span>
  </label>
</template>

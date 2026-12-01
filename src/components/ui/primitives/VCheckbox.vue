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
      class="vexa-btn-press vexa-focus-ring mt-0.5 flex h-4 w-4 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border disabled:cursor-not-allowed"
      :style="
        modelValue
          ? {
              backgroundColor: 'var(--primary)',
              borderColor: 'var(--primary)',
              color: 'var(--primary-foreground)',
              boxShadow: 'var(--shadow-xs)'
            }
          : {
              backgroundColor: 'var(--bg-input)',
              borderColor: 'var(--border-strong)',
              boxShadow: 'var(--shadow-xs)'
            }
      "
      @click="toggle"
    >
      <Check v-if="modelValue" :size="11" :stroke-width="2.75" />
    </button>
    <span v-if="label || description" class="min-w-0 leading-tight">
      <span v-if="label" class="block text-xs font-medium" style="color: var(--text-primary)">
        {{ label }}
      </span>
      <span v-if="description" class="mt-0.5 block text-[11px]" style="color: var(--text-muted)">
        {{ description }}
      </span>
    </span>
  </label>
</template>

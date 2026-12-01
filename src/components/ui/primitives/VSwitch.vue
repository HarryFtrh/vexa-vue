<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: boolean;
    label?: string;
    ariaLabel?: string;
    disabled?: boolean;
  }>(),
  { label: '', ariaLabel: 'Toggle switch', disabled: false }
);

const emit = defineEmits<{ (e: 'update:modelValue', val: boolean): void }>();
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="modelValue"
    :aria-label="label || ariaLabel"
    :disabled="disabled"
    class="vexa-focus-ring inline-flex cursor-pointer items-center gap-2 rounded-full disabled:cursor-not-allowed disabled:opacity-50"
    @click="emit('update:modelValue', !modelValue)"
  >
    <span
      class="relative inline-flex h-5 w-9 shrink-0 rounded-full p-0.5 transition-all duration-200"
      :style="
        modelValue
          ? {
              background: 'var(--primary-gradient)',
              boxShadow: 'var(--shadow-primary)'
            }
          : {
              backgroundColor: 'var(--border-strong)',
              boxShadow: 'inset 0 1px 2px rgba(0, 0, 0, 0.14)'
            }
      "
    >
      <span
        class="h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-200 [transition-timing-function:cubic-bezier(0.34,1.56,0.64,1)]"
        :class="modelValue ? 'translate-x-4' : 'translate-x-0'"
      />
    </span>
    <span v-if="label" class="text-xs font-medium" style="color: var(--text-primary)">{{ label }}</span>
  </button>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: string;
    label?: string;
    placeholder?: string;
    hint?: string;
    error?: string | string[];
    rows?: number;
    maxlength?: number;
    disabled?: boolean;
    required?: boolean;
    floating?: boolean;
    id?: string;
  }>(),
  {
    label: '',
    placeholder: '',
    hint: '',
    error: '',
    rows: 3,
    maxlength: undefined,
    disabled: false,
    required: false,
    floating: false,
    id: undefined
  }
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const errorText = computed(() => (Array.isArray(props.error) ? (props.error[0] ?? '') : (props.error ?? '')));
const useFloating = computed(() => props.floating && Boolean(props.label));
</script>

<template>
  <div class="space-y-1">
    <div v-if="(!useFloating && label) || maxlength" class="flex items-center justify-between gap-2">
      <label v-if="!useFloating && label" :for="id" class="block text-xs font-semibold">
        {{ label }}
        <span v-if="required" style="color: var(--danger)">*</span>
      </label>
      <span v-else />
      <span v-if="maxlength" class="font-mono-num text-[11px]" style="color: var(--text-muted)">
        {{ modelValue.length }}/{{ maxlength }}
      </span>
    </div>
    <div class="relative">
      <textarea
        :id="id"
        :value="modelValue"
        :rows="rows"
        :maxlength="maxlength"
        :placeholder="useFloating ? ' ' : placeholder"
        :disabled="disabled"
        :required="required"
        :data-error="errorText ? 'true' : undefined"
        class="vexa-input w-full resize-y px-3 text-xs leading-relaxed disabled:cursor-not-allowed disabled:opacity-55"
        :class="useFloating ? 'py-2.5' : 'py-2'"
        :style="
          errorText ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 3px var(--danger-soft)' } : undefined
        "
        @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
      />
      <label v-if="useFloating" :for="id" class="vexa-floating-label vexa-floating-label--textarea">
        {{ label }}
        <span v-if="required" style="color: var(--danger)">*</span>
      </label>
    </div>
    <p v-if="errorText" class="text-[11px] font-medium" style="color: var(--danger)">
      {{ errorText }}
    </p>
    <p v-else-if="hint" class="text-[11px]" style="color: var(--text-muted)">
      {{ hint }}
    </p>
  </div>
</template>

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
    id: undefined
  }
);

const emit = defineEmits<{ 'update:modelValue': [value: string] }>();

const errorText = computed(() => (Array.isArray(props.error) ? (props.error[0] ?? '') : (props.error ?? '')));
</script>

<template>
  <div class="space-y-1">
    <div v-if="label || maxlength" class="flex items-center justify-between gap-2">
      <label v-if="label" :for="id" class="block text-xs font-semibold">
        {{ label }}
        <span v-if="required" style="color: var(--danger)">*</span>
      </label>
      <span v-if="maxlength" class="font-mono-num text-[11px]" style="color: var(--text-muted)">
        {{ modelValue.length }}/{{ maxlength }}
      </span>
    </div>
    <textarea
      :id="id"
      :value="modelValue"
      :rows="rows"
      :maxlength="maxlength"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      class="vexa-input w-full resize-y px-3 py-2 text-xs leading-relaxed disabled:cursor-not-allowed disabled:opacity-55"
      :style="
        errorText ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 3px var(--danger-soft)' } : undefined
      "
      @input="emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <p v-if="errorText" class="text-[11px] font-medium" style="color: var(--danger)">
      {{ errorText }}
    </p>
    <p v-else-if="hint" class="text-[11px]" style="color: var(--text-muted)">
      {{ hint }}
    </p>
  </div>
</template>

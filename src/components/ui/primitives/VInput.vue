<script setup lang="ts">
import { computed, ref } from 'vue';
import { Eye, EyeOff } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    label?: string;
    type?: string;
    placeholder?: string;
    hint?: string;
    error?: string | string[];
    required?: boolean;
    disabled?: boolean;
    id?: string;
  }>(),
  { label: '', type: 'text', placeholder: '', hint: '', error: '', required: false, disabled: false, id: '' }
);

const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>();
const showPassword = ref(false);

const errorMessage = computed(() => (Array.isArray(props.error) ? (props.error[0] ?? '') : props.error));
const resolvedType = computed(() =>
  props.type === 'password' ? (showPassword.value ? 'text' : 'password') : props.type
);
</script>

<template>
  <div>
    <div v-if="label || $slots['label-right']" class="mb-1.5 flex items-center justify-between gap-2">
      <label v-if="label" :for="id || undefined" class="block text-xs font-semibold">
        {{ label }}
        <span v-if="required" style="color: var(--danger)">*</span>
      </label>
      <slot name="label-right" />
    </div>
    <div class="relative">
      <input
        :id="id || undefined"
        :value="modelValue"
        :type="resolvedType"
        :placeholder="placeholder"
        :required="required"
        :disabled="disabled"
        class="vexa-input w-full px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-50"
        :class="type === 'password' ? 'pr-9' : ''"
        :style="
          errorMessage ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 3px var(--danger-soft)' } : {}
        "
        @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
      />
      <button
        v-if="type === 'password'"
        type="button"
        class="vexa-table-row vexa-focus-ring absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1"
        style="color: var(--text-muted)"
        :title="showPassword ? 'Hide password' : 'Show password'"
        @click="showPassword = !showPassword"
      >
        <EyeOff v-if="showPassword" :size="14" />
        <Eye v-else :size="14" />
      </button>
    </div>
    <p v-if="errorMessage" class="mt-1 text-[11px] font-medium" style="color: var(--danger)">
      {{ errorMessage }}
    </p>
    <p v-else-if="hint" class="mt-1 text-[11px]" style="color: var(--text-muted)">{{ hint }}</p>
  </div>
</template>

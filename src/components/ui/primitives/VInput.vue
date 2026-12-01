<script setup lang="ts">
import { computed, ref } from 'vue';
import { Mask } from 'maska';
import { Eye, EyeOff } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    label?: string;
    type?: string;
    placeholder?: string;
    hint?: string;
    error?: string | string[];
    mask?: string;
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    id?: string;
  }>(),
  {
    label: '',
    type: 'text',
    placeholder: '',
    hint: '',
    error: '',
    mask: '',
    required: false,
    disabled: false,
    floating: false,
    id: ''
  }
);

const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>();
const showPassword = ref(false);

const errorMessage = computed(() => (Array.isArray(props.error) ? (props.error[0] ?? '') : props.error));
const resolvedType = computed(() =>
  props.type === 'password' ? (showPassword.value ? 'text' : 'password') : props.type
);
const useFloating = computed(() => props.floating && Boolean(props.label));
const masker = computed(() => (props.mask ? new Mask({ mask: props.mask }) : null));

const onInput = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const nextVal = masker.value ? masker.value.masked(input.value) : input.value;
  if (input.value !== nextVal) input.value = nextVal;
  emit('update:modelValue', nextVal);
};
</script>

<template>
  <div>
    <div
      v-if="(!useFloating && label) || $slots['label-right']"
      class="mb-1.5 flex items-center justify-between gap-2"
    >
      <label v-if="!useFloating && label" :for="id || undefined" class="block text-xs font-semibold">
        {{ label }}
        <span v-if="required" style="color: var(--danger)">*</span>
      </label>
      <span v-else />
      <slot name="label-right" />
    </div>
    <div class="relative">
      <input
        :id="id || undefined"
        :value="modelValue"
        :type="resolvedType"
        :placeholder="useFloating ? ' ' : placeholder"
        :required="required"
        :disabled="disabled"
        :data-error="errorMessage ? 'true' : undefined"
        class="vexa-input w-full px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50"
        :class="[useFloating ? 'py-2.5' : 'py-2', type === 'password' ? 'pr-9' : '']"
        :style="
          errorMessage ? { borderColor: 'var(--danger)', boxShadow: '0 0 0 3px var(--danger-soft)' } : {}
        "
        @input="onInput"
      />
      <label v-if="useFloating" :for="id || undefined" class="vexa-floating-label">
        {{ label }}
        <span v-if="required" style="color: var(--danger)">*</span>
      </label>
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

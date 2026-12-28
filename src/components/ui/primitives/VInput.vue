<script setup lang="ts">
import { computed, ref } from 'vue';
import { Mask } from 'maska';
import { Eye, EyeOff } from '@lucide/vue';
import { EMAIL_REGEX } from '@/utils/validation';

const URL_REGEX = /^https?:\/\/[^\s/$.?#].[^\s]*$/i;

const props = withDefaults(
  defineProps<{
    modelValue: string | number;
    label?: string;
    type?: string;
    placeholder?: string;
    hint?: string;
    error?: string | string[];
    mask?: string;
    autocomplete?: string;
    revealable?: boolean;
    required?: boolean;
    disabled?: boolean;
    floating?: boolean;
    validateOnBlur?: boolean;
    validator?: (value: string) => string | null | undefined;
    id?: string;
  }>(),
  {
    label: '',
    type: 'text',
    placeholder: '',
    hint: '',
    error: '',
    mask: '',
    autocomplete: undefined,
    revealable: true,
    required: false,
    disabled: false,
    floating: true,
    validateOnBlur: true,
    validator: undefined,
    id: ''
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', val: string): void;
  (e: 'keydown', event: KeyboardEvent): void;
  (e: 'keyup', event: KeyboardEvent): void;
}>();
const showPassword = ref(false);
const touched = ref(false);
const liveError = ref('');

const computeLiveError = (raw: string): string => {
  if (!props.validateOnBlur) return '';
  const trimmed = raw.trim();
  if (props.required && !trimmed) return 'This field is required.';
  if (props.type === 'email' && trimmed && !EMAIL_REGEX.test(trimmed)) {
    return 'Please enter a valid email address.';
  }
  if (props.type === 'url' && trimmed && !URL_REGEX.test(trimmed)) {
    return 'Please enter a valid URL (https://...).';
  }
  if (props.validator) {
    return props.validator(raw) ?? '';
  }
  return '';
};

const externalError = computed(() => (Array.isArray(props.error) ? (props.error[0] ?? '') : props.error));
const errorMessage = computed(() => externalError.value || (props.validateOnBlur ? liveError.value : ''));
const canReveal = computed(() => props.type === 'password' && props.revealable);
const resolvedType = computed(() =>
  canReveal.value ? (showPassword.value ? 'text' : 'password') : props.type
);
const useFloating = computed(() => props.floating && Boolean(props.label));
const masker = computed(() => (props.mask ? new Mask({ mask: props.mask }) : null));

const onInput = (event: Event) => {
  const input = event.target as HTMLInputElement;
  const nextVal = masker.value ? masker.value.masked(input.value) : input.value;
  if (input.value !== nextVal) input.value = nextVal;
  if (touched.value || liveError.value) {
    liveError.value = computeLiveError(nextVal);
  }
  emit('update:modelValue', nextVal);
};

const onBlur = (event: Event) => {
  touched.value = true;
  const input = event.target as HTMLInputElement;
  liveError.value = computeLiveError(input.value);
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
        <span class="text-danger" v-if="required">*</span>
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
        :autocomplete="autocomplete"
        :required="required"
        :disabled="disabled"
        :data-error="errorMessage ? 'true' : undefined"
        :aria-invalid="errorMessage ? 'true' : undefined"
        class="vexa-input w-full px-3 text-xs disabled:cursor-not-allowed disabled:opacity-50"
        :class="[
          useFloating ? 'py-2.5' : 'py-2',
          canReveal ? 'pr-9' : '',
          errorMessage ? 'border-danger ring-danger-soft ring-3' : ''
        ]"
        @input="onInput"
        @blur="onBlur"
        @keydown="emit('keydown', $event)"
        @keyup="emit('keyup', $event)"
      />
      <label v-if="useFloating" :for="id || undefined" class="vexa-floating-label">
        {{ label }}
        <span class="text-danger" v-if="required">*</span>
      </label>
      <button
        v-if="canReveal"
        type="button"
        class="vexa-focus-ring text-muted hover:bg-subtle hover:text-foreground absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1 transition-colors"
        :aria-label="showPassword ? 'Hide password' : 'Show password'"
        :title="showPassword ? 'Hide password' : 'Show password'"
        @click="showPassword = !showPassword"
      >
        <EyeOff v-if="showPassword" :size="14" />
        <Eye v-else :size="14" />
      </button>
    </div>
    <p v-if="errorMessage" class="text-danger mt-1 text-[11px] font-medium">
      {{ errorMessage }}
    </p>
    <p v-else-if="hint" class="text-muted mt-1 text-[11px]">{{ hint }}</p>
  </div>
</template>

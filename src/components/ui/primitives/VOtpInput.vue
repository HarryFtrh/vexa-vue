<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: string;
    length?: number;
    disabled?: boolean;
    error?: string;
    masked?: boolean;
  }>(),
  {
    length: 6,
    disabled: false,
    error: '',
    masked: false
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
  complete: [code: string];
}>();

const inputs = ref<HTMLInputElement[]>([]);

const digits = computed(() => {
  const chars = props.modelValue.replace(/\D/g, '').slice(0, props.length).split('');
  return Array.from({ length: props.length }, (_, idx) => chars[idx] ?? '');
});

function updateAt(index: number, value: string) {
  const clean = value.replace(/\D/g, '');
  const next = [...digits.value];
  if (clean.length > 1) {
    clean
      .slice(0, props.length - index)
      .split('')
      .forEach((c, offset) => {
        next[index + offset] = c;
      });
    const joined = next.join('');
    emit('update:modelValue', joined);
    const focusIdx = Math.min(props.length - 1, index + clean.length);
    inputs.value[focusIdx]?.focus();
    if (joined.length === props.length) emit('complete', joined);
    return;
  }

  next[index] = clean;
  const joined = next.join('');
  emit('update:modelValue', joined);
  if (clean && index < props.length - 1) {
    inputs.value[index + 1]?.focus();
  }
  if (joined.length === props.length) {
    emit('complete', joined);
  }
}

function onKeydown(index: number, e: KeyboardEvent) {
  if (e.key === 'Backspace' && !digits.value[index] && index > 0) {
    inputs.value[index - 1]?.focus();
  }
  if (e.key === 'ArrowLeft' && index > 0) {
    inputs.value[index - 1]?.focus();
  }
  if (e.key === 'ArrowRight' && index < props.length - 1) {
    inputs.value[index + 1]?.focus();
  }
}

function onPaste(e: ClipboardEvent) {
  e.preventDefault();
  const pasted = e.clipboardData?.getData('text') ?? '';
  if (pasted) updateAt(0, pasted);
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <div class="flex flex-wrap items-center gap-1.5 sm:gap-2" @paste="onPaste">
      <input
        v-for="(digit, idx) in digits"
        :key="idx"
        :ref="
          (el) => {
            if (el) inputs[idx] = el as HTMLInputElement;
          }
        "
        :value="digit"
        :type="masked ? 'password' : 'text'"
        inputmode="numeric"
        maxlength="1"
        autocomplete="one-time-code"
        :disabled="disabled"
        :aria-label="`Digit ${idx + 1}`"
        class="h-10 w-9 rounded-[var(--radius-sm)] border bg-[var(--bg-input)] text-center font-mono text-base font-semibold text-[var(--text-primary)] transition-colors outline-none disabled:opacity-50 sm:h-11 sm:w-10"
        :class="
          error ? 'border-[var(--danger)]' : 'border-[var(--border-color)] focus:border-[var(--primary)]'
        "
        @input="updateAt(idx, ($event.target as HTMLInputElement).value)"
        @keydown="onKeydown(idx, $event)"
      />
    </div>
    <p v-if="error" class="text-xs text-[var(--danger)]">{{ error }}</p>
  </div>
</template>

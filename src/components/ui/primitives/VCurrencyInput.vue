<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    modelValue: string;
    currency?: 'IDR' | 'USD' | 'CNY' | 'EUR';
    decimals?: number;
    label?: string;
    placeholder?: string;
    error?: string;
    disabled?: boolean;
  }>(),
  {
    currency: 'IDR',
    decimals: 2,
    label: '',
    placeholder: '0',
    error: '',
    disabled: false
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();

const prefixMap: Record<string, string> = {
  IDR: 'Rp',
  USD: '$',
  CNY: '¥',
  EUR: '€'
};

const isIdLocale = computed(() => props.currency === 'IDR' || props.currency === 'EUR');
const thousandSep = computed(() => (isIdLocale.value ? '.' : ','));
const decimalSep = computed(() => (isIdLocale.value ? ',' : '.'));
const prefix = computed(() => prefixMap[props.currency] ?? props.currency);

function formatDisplay(raw: string): string {
  if (!raw) return '';
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  if (!cleaned || cleaned === '-') return cleaned;
  const isNeg = cleaned.startsWith('-');
  const unsigned = isNeg ? cleaned.slice(1) : cleaned;
  const [intPart = '', fracPart] = unsigned.split('.');
  const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, thousandSep.value);
  const sign = isNeg ? '-' : '';
  if (props.decimals > 0 && fracPart !== undefined) {
    return `${sign}${formattedInt}${decimalSep.value}${fracPart.slice(0, props.decimals)}`;
  }
  return `${sign}${formattedInt}`;
}

function parseToCanonical(input: string): string {
  const isNeg = input.trim().startsWith('-');
  const stripped = input
    .replaceAll(thousandSep.value, '')
    .replace(decimalSep.value, '.')
    .replace(/[^0-9.]/g, '');
  if (!stripped) return '';
  const [intPart = '0', fracPart] = stripped.split('.');
  const normalizedInt = intPart.replace(/^0+(?=\d)/, '') || '0';
  const sign = isNeg ? '-' : '';
  if (props.decimals > 0 && fracPart !== undefined) {
    return `${sign}${normalizedInt}.${fracPart.slice(0, props.decimals)}`;
  }
  return `${sign}${normalizedInt}`;
}

const displayValue = ref(formatDisplay(props.modelValue));
const focused = ref(false);

watch(
  () => props.modelValue,
  (val) => {
    if (!focused.value) {
      displayValue.value = formatDisplay(val);
    }
  }
);

function onInput(e: Event) {
  const target = e.target as HTMLInputElement;
  displayValue.value = target.value;
  emit('update:modelValue', parseToCanonical(target.value));
}

function onBlur() {
  focused.value = false;
  displayValue.value = formatDisplay(props.modelValue);
}

function onFocus() {
  focused.value = true;
}
</script>

<template>
  <div class="flex flex-col gap-1.5">
    <label v-if="label" class="text-xs font-medium text-[var(--text-primary)]">{{ label }}</label>
    <div
      class="flex items-center overflow-hidden rounded-[var(--radius-sm)] border bg-[var(--bg-input)] transition-colors"
      :class="
        error ? 'border-[var(--danger)]' : 'border-[var(--border-color)] focus-within:border-[var(--primary)]'
      "
    >
      <span
        class="border-r border-[var(--border-color)] bg-[var(--bg-subtle)] px-3 py-2 font-mono text-xs font-semibold text-[var(--text-muted)] select-none"
      >
        {{ prefix }}
      </span>
      <input
        :value="displayValue"
        type="text"
        inputmode="decimal"
        :placeholder="placeholder"
        :disabled="disabled"
        class="w-full bg-transparent px-3 py-2 text-right font-mono text-sm text-[var(--text-primary)] outline-none disabled:cursor-not-allowed disabled:opacity-50"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />
    </div>
    <p v-if="error" class="text-xs text-[var(--danger)]">{{ error }}</p>
  </div>
</template>

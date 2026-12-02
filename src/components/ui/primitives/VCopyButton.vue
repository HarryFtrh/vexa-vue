<script setup lang="ts">
import { ref } from 'vue';
import { Check, Copy } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    value: string;
    label?: string;
    copiedLabel?: string;
    size?: 'xs' | 'sm';
    variant?: 'secondary' | 'ghost';
  }>(),
  { label: '', copiedLabel: 'Copied', size: 'xs', variant: 'secondary' }
);

const emit = defineEmits<{ copied: [value: string] }>();
const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | null = null;

const copy = async () => {
  if (typeof navigator !== 'undefined' && navigator.clipboard) {
    await navigator.clipboard.writeText(props.value);
  }
  copied.value = true;
  emit('copied', props.value);
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    copied.value = false;
  }, 1800);
};
</script>

<template>
  <button
    type="button"
    class="vexa-btn-press vexa-focus-ring vexa-table-row inline-flex cursor-pointer items-center gap-1.5 rounded-md font-semibold"
    :class="[
      size === 'xs' ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
      variant === 'secondary'
        ? [
            'bg-card shadow-subtle border',
            copied ? 'border-success/50 text-success' : 'border-border text-foreground'
          ]
        : copied
          ? 'text-success'
          : 'text-secondary'
    ]"
    :title="copied ? copiedLabel : label || 'Copy to clipboard'"
    @click="copy"
  >
    <Check v-if="copied" :size="size === 'xs' ? 12 : 13" />
    <Copy v-else :size="size === 'xs' ? 12 : 13" />
    <span v-if="label || copied">{{ copied ? copiedLabel : label }}</span>
  </button>
</template>

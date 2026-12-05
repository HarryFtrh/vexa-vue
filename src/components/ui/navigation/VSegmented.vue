<script setup lang="ts">
import { computed } from 'vue';

type SegmentedOption = string | { value: string; label: string };

const props = withDefaults(
  defineProps<{
    options: SegmentedOption[];
    modelValue: string;
    size?: 'xs' | 'sm';
    accent?: boolean;
  }>(),
  { size: 'xs', accent: false }
);

const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>();

const normalized = computed(() =>
  props.options.map((opt) => (typeof opt === 'string' ? { value: opt, label: opt } : opt))
);
</script>

<template>
  <div
    class="border-border bg-subtle inline-flex max-w-full flex-wrap rounded-lg border p-0.5"
    :class="size === 'xs' ? 'text-[11px]' : 'text-xs'"
  >
    <button
      v-for="opt in normalized"
      :key="opt.value"
      type="button"
      class="vexa-btn-press vexa-focus-ring cursor-pointer rounded-md font-medium whitespace-nowrap"
      :class="[
        size === 'xs' ? 'px-2.5 py-1' : 'px-3 py-1.5',
        modelValue === opt.value
          ? accent
            ? 'bg-primary-gradient text-primary-foreground shadow-brand'
            : 'bg-card text-foreground ring-border-strong shadow-xs ring-1'
          : 'text-muted'
      ]"
      @click="emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

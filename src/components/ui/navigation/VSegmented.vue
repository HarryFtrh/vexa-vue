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
    class="inline-flex max-w-full flex-wrap rounded-lg border p-0.5"
    :class="size === 'xs' ? 'text-[11px]' : 'text-xs'"
    style="border-color: var(--border-color); background-color: var(--bg-subtle)"
  >
    <button
      v-for="opt in normalized"
      :key="opt.value"
      type="button"
      class="vexa-btn-press vexa-focus-ring cursor-pointer rounded-md font-medium"
      :class="size === 'xs' ? 'px-2.5 py-1' : 'px-3 py-1.5'"
      :style="
        modelValue === opt.value
          ? accent
            ? {
                background: 'var(--primary-gradient)',
                color: 'var(--primary-foreground)',
                boxShadow: 'var(--shadow-primary)'
              }
            : {
                backgroundColor: 'var(--bg-card)',
                color: 'var(--text-primary)',
                boxShadow:
                  '0 2px 6px rgba(0, 0, 0, 0.14), 0 0 0 1px var(--border-strong), var(--card-specular)'
              }
          : { color: 'var(--text-muted)' }
      "
      @click="emit('update:modelValue', opt.value)"
    >
      {{ opt.label }}
    </button>
  </div>
</template>

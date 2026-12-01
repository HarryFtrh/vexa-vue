<script setup lang="ts">
import { Search, X } from '@lucide/vue';

withDefaults(
  defineProps<{
    modelValue: string;
    placeholder?: string;
  }>(),
  { placeholder: 'Search...' }
);

const emit = defineEmits<{ (e: 'update:modelValue', val: string): void }>();
</script>

<template>
  <div class="relative w-full">
    <Search
      :size="14"
      :stroke-width="1.75"
      class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
      style="color: var(--text-muted)"
    />
    <input
      :value="modelValue"
      type="text"
      :placeholder="placeholder"
      class="vexa-input w-full py-2 pr-8 pl-9 text-xs"
      @input="emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <button
      v-if="modelValue"
      type="button"
      aria-label="Clear search"
      class="vexa-table-row vexa-focus-ring absolute top-1/2 right-2 -translate-y-1/2 cursor-pointer rounded p-1"
      style="color: var(--text-muted)"
      @click="emit('update:modelValue', '')"
    >
      <X :size="12" />
    </button>
  </div>
</template>

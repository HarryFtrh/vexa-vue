<script setup lang="ts">
import VBadge from './VBadge.vue';

interface RadioOption {
  value: string;
  label: string;
  description?: string;
  badge?: string;
}

withDefaults(
  defineProps<{
    modelValue: string;
    options: RadioOption[];
    label?: string;
    variant?: 'inline' | 'card';
    columns?: 1 | 2 | 3;
  }>(),
  { label: '', variant: 'card', columns: 2 }
);

const emit = defineEmits<{
  'update:modelValue': [value: string];
}>();
</script>

<template>
  <div class="space-y-2" role="radiogroup">
    <span v-if="label" class="block text-xs font-medium" style="color: var(--text-secondary)">
      {{ label }}
    </span>

    <div v-if="variant === 'inline'" class="flex flex-wrap items-center gap-4">
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        role="radio"
        :aria-checked="modelValue === opt.value"
        class="inline-flex cursor-pointer items-center gap-2 text-xs transition"
        @click="emit('update:modelValue', opt.value)"
      >
        <span
          class="flex h-4 w-4 items-center justify-center rounded-full border transition"
          :style="{
            borderColor: modelValue === opt.value ? 'var(--primary)' : 'var(--border-strong)'
          }"
        >
          <span
            v-if="modelValue === opt.value"
            class="h-2 w-2 rounded-full"
            style="background-color: var(--primary)"
          />
        </span>
        <span class="font-medium" style="color: var(--text-primary)">{{ opt.label }}</span>
      </button>
    </div>

    <div
      v-else
      class="grid gap-2.5"
      :class="
        columns === 1
          ? 'grid-cols-1'
          : columns === 3
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2'
      "
    >
      <button
        v-for="opt in options"
        :key="opt.value"
        type="button"
        role="radio"
        :aria-checked="modelValue === opt.value"
        class="flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-left transition"
        :style="
          modelValue === opt.value
            ? {
                borderColor: 'var(--primary)',
                backgroundColor: 'var(--primary-soft)'
              }
            : {
                borderColor: 'var(--border-color)',
                backgroundColor: 'var(--bg-card)'
              }
        "
        @click="emit('update:modelValue', opt.value)"
      >
        <span
          class="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition"
          :style="{
            borderColor: modelValue === opt.value ? 'var(--primary)' : 'var(--border-strong)'
          }"
        >
          <span
            v-if="modelValue === opt.value"
            class="h-2 w-2 rounded-full"
            style="background-color: var(--primary)"
          />
        </span>
        <div class="min-w-0 flex-1">
          <div class="flex items-center gap-2">
            <span class="text-xs font-semibold" style="color: var(--text-primary)">{{ opt.label }}</span>
            <VBadge v-if="opt.badge" variant="primary">{{ opt.badge }}</VBadge>
          </div>
          <p v-if="opt.description" class="mt-0.5 text-[11px] leading-snug" style="color: var(--text-muted)">
            {{ opt.description }}
          </p>
        </div>
      </button>
    </div>
  </div>
</template>

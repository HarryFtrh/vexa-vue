<script setup lang="ts">
import { Check } from '@lucide/vue';

interface VStepItem {
  title: string;
  description?: string;
}

const props = withDefaults(
  defineProps<{
    steps: VStepItem[];
    current: number;
    completed?: boolean;
    clickable?: boolean;
  }>(),
  { completed: false, clickable: false }
);

const emit = defineEmits<{ select: [step: number] }>();

const handleSelect = (n: number) => {
  if (!props.clickable) return;
  emit('select', n);
};
</script>

<template>
  <div
    class="grid grid-cols-1 gap-4 border-b pb-5 sm:grid-cols-2 md:grid-cols-[repeat(var(--stepper-cols),minmax(0,1fr))]"
    :style="{
      borderColor: 'var(--border-color)',
      '--stepper-cols': Math.max(1, steps.length)
    }"
  >
    <component
      :is="clickable ? 'button' : 'div'"
      v-for="(s, idx) in steps"
      :key="s.title"
      :type="clickable ? 'button' : undefined"
      class="flex items-center gap-3 text-left"
      :class="clickable ? 'cursor-pointer transition hover:opacity-85' : ''"
      @click="handleSelect(idx + 1)"
    >
      <div
        class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold transition-colors"
        :style="
          current >= idx + 1 || completed
            ? { backgroundColor: 'var(--primary)', color: 'var(--primary-foreground)' }
            : { backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }
        "
      >
        <Check v-if="current > idx + 1 || completed" :size="16" />
        <span v-else class="font-mono-num">{{ idx + 1 }}</span>
      </div>
      <div class="min-w-0">
        <p class="truncate text-xs font-semibold">{{ s.title }}</p>
        <p v-if="s.description" class="truncate text-[11px]" style="color: var(--text-muted)">
          {{ s.description }}
        </p>
      </div>
    </component>
  </div>
</template>

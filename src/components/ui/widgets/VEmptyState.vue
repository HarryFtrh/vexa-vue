<script setup lang="ts">
import { Inbox } from '@lucide/vue';

withDefaults(
  defineProps<{
    title: string;
    description?: string;
  }>(),
  { description: '' }
);
</script>

<template>
  <div class="flex flex-col items-center justify-center px-4 py-10 text-center">
    <div
      class="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border"
      style="
        background-color: var(--bg-subtle);
        border-color: var(--border-color);
        color: var(--text-muted);
        box-shadow: var(--shadow-xs);
      "
    >
      <slot name="icon">
        <Inbox :size="20" :stroke-width="1.75" />
      </slot>
    </div>
    <p class="text-xs font-semibold" style="color: var(--text-primary)">{{ title }}</p>
    <p v-if="description" class="mt-1 max-w-xs text-[11px] leading-relaxed" style="color: var(--text-muted)">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>

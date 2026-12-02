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
      class="bg-subtle border-border text-muted mb-3 flex h-11 w-11 items-center justify-center rounded-xl border"
      style="box-shadow: var(--shadow-xs)"
    >
      <slot name="icon">
        <Inbox :size="20" :stroke-width="1.75" />
      </slot>
    </div>
    <p class="text-foreground text-xs font-semibold">{{ title }}</p>
    <p v-if="description" class="text-muted mt-1 max-w-xs text-[11px] leading-relaxed">
      {{ description }}
    </p>
    <div v-if="$slots.action" class="mt-4">
      <slot name="action" />
    </div>
  </div>
</template>

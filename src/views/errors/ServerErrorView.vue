<script setup lang="ts">
import { RotateCw } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';

const reload = () => {
  window.location.reload();
};
</script>

<template>
  <VErrorPage
    code="500"
    tone="danger"
    title="Internal server error"
    description="Something went wrong on our end. Please try again in a moment."
  >
    <template #actions>
      <button
        type="button"
        class="border-border bg-surface text-foreground hover:bg-subtle rounded-control inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold transition-colors"
        @click="reload"
      >
        <RotateCw :size="13" />
        Try again
      </button>
    </template>
  </VErrorPage>
</template>

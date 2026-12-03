<script setup lang="ts">
import { RotateCw } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';

const reload = () => {
  window.location.reload();
};
</script>

<template>
  <VErrorPage
    code="503"
    tone="warning"
    title="Service unavailable"
    description="We're temporarily down for maintenance. Please check back shortly."
  >
    <template #actions>
      <button
        type="button"
        class="border-border bg-surface text-foreground hover:bg-subtle rounded-control inline-flex cursor-pointer items-center gap-1.5 border px-4 py-2 text-xs font-semibold transition-colors"
        @click="reload"
      >
        <RotateCw :size="13" />
        Refresh
      </button>
    </template>
  </VErrorPage>
</template>

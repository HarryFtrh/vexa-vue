<script setup lang="ts">
import { RotateCw, ServerCrash } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';

const reload = () => {
  window.location.reload();
};
</script>

<template>
  <VErrorPage
    code="500"
    badge="Server Error"
    tone="danger"
    illustration="/illustrations/error-500.webp"
    illustration-alt="Server error illustration"
    title="Internal server error"
    description="Something went wrong on our end. Please try again in a moment."
  >
    <template #icon>
      <ServerCrash :size="13" :stroke-width="2" />
    </template>
    <template #actions>
      <button
        type="button"
        class="vexa-table-row border-border inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold"
        @click="reload"
      >
        <RotateCw :size="13" />
        Try again
      </button>
    </template>
  </VErrorPage>
</template>

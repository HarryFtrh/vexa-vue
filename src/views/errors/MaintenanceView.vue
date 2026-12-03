<script setup lang="ts">
import { RotateCw, Wrench } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';

const reload = () => {
  window.location.reload();
};
</script>

<template>
  <VErrorPage
    code="503"
    badge="Maintenance"
    tone="warning"
    illustration="/illustrations/error-503.svg"
    illustration-alt="Service maintenance illustration"
    title="Service unavailable"
    description="We're temporarily down for maintenance. Please check back shortly."
  >
    <template #icon>
      <Wrench :size="13" :stroke-width="2" />
    </template>
    <template #actions>
      <button
        type="button"
        class="vexa-table-row border-border inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-4 py-2.5 text-xs font-semibold"
        @click="reload"
      >
        <RotateCw :size="13" />
        Refresh
      </button>
    </template>
  </VErrorPage>
</template>

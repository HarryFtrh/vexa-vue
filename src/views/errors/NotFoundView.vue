<script setup lang="ts">
import { FileQuestion } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';
</script>

<template>
  <VErrorPage
    code="404"
    badge="Not Found"
    title="Page Not Found"
    description="We couldn't find the route you requested. It may have been moved or does not exist in this workspace."
  >
    <template #icon>
      <FileQuestion :size="26" :stroke-width="1.75" />
    </template>
  </VErrorPage>
</template>

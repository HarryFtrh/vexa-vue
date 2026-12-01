<script setup lang="ts">
import { Compass } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';
</script>

<template>
  <VErrorPage
    code="404"
    badge="Not Found"
    illustration="/illustrations/error-404.jpg"
    illustration-alt="Minimalist aluminum compass resting on folded architectural grid"
    title="Page Not Found"
    description="We couldn't find the route you requested. It may have been moved, renamed, or does not exist in this workspace."
  >
    <template #icon>
      <Compass :size="13" :stroke-width="2" />
    </template>
  </VErrorPage>
</template>

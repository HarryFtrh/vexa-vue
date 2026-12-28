<script setup lang="ts">
import { useRouter } from 'vue-router';
import { VButton, VErrorPage } from '@/components/ui';

const router = useRouter();
</script>

<template>
  <VErrorPage
    code="404"
    action-label="Back to dashboard"
    title="Page not found"
    description="The link may be broken, or the page has been moved or removed."
  >
    <p class="text-muted text-xs">Tip: press <kbd class="vexa-kbd">⌘K</kbd> to search any page.</p>

    <template #actions>
      <VButton variant="secondary" size="md" @click="router.back()">Go back</VButton>
    </template>
  </VErrorPage>
</template>

<script setup lang="ts">
import { useRouter } from 'vue-router';
import { VButton, VCopyButton, VErrorPage } from '@/components/ui';

const router = useRouter();
const errorId = `ERR-${Math.random().toString(16).slice(2, 8).toUpperCase().padEnd(6, '0')}`;

const reload = () => {
  window.location.reload();
};
</script>

<template>
  <VErrorPage
    code="500"
    action-label=""
    title="Something went wrong"
    description="An unexpected error happened on our side. It has been logged automatically."
  >
    <div
      class="border-border flex items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5 text-xs"
    >
      <span class="text-secondary">
        Error ID <strong class="font-mono-num text-foreground">{{ errorId }}</strong>
      </span>
      <VCopyButton :value="errorId" label="Copy" variant="ghost" />
    </div>

    <template #actions>
      <VButton variant="primary" size="md" @click="reload">Try again</VButton>
      <VButton variant="secondary" size="md" @click="router.push('/dashboards/analytics')">
        Back to dashboard
      </VButton>
    </template>

    <template #footer>
      <a href="mailto:support@vexa.dev" class="hover:underline">Contact support</a>
    </template>
  </VErrorPage>
</template>

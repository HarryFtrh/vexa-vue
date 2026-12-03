<script setup lang="ts">
import { useRouter } from 'vue-router';
import { VErrorPage } from '@/components/ui';

const router = useRouter();
const goBack = () => router.back();
</script>

<template>
  <VErrorPage
    code="403"
    tone="danger"
    title="Access denied"
    description="You don't have permission to view this page. Contact your workspace administrator if you think this is a mistake."
  >
    <template #actions>
      <button
        type="button"
        class="border-border bg-surface text-foreground hover:bg-subtle rounded-control cursor-pointer border px-4 py-2 text-xs font-semibold transition-colors"
        @click="goBack"
      >
        Go back
      </button>
    </template>
  </VErrorPage>
</template>

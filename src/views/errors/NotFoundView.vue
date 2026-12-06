<script setup lang="ts">
import { useRouter } from 'vue-router';
import { Compass } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';

const router = useRouter();
const goBack = () => router.back();
</script>

<template>
  <VErrorPage
    code="404"
    badge="Not Found"
    illustration="/illustrations/error-404.webp"
    illustration-alt="Page not found illustration"
    title="Page not found"
    description="The page you're looking for doesn't exist or has been moved."
  >
    <template #icon>
      <Compass :size="13" :stroke-width="2" />
    </template>
    <template #actions>
      <button
        type="button"
        class="vexa-table-row border-border cursor-pointer rounded-lg border px-4 py-2.5 text-xs font-semibold"
        @click="goBack"
      >
        Go back
      </button>
    </template>
  </VErrorPage>
</template>

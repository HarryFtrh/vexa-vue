<script setup lang="ts">
import { useRouter } from 'vue-router';
import { ShieldAlert } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';

const router = useRouter();
const goBack = () => router.back();
</script>

<template>
  <VErrorPage
    code="403"
    badge="Forbidden"
    tone="danger"
    illustration="/illustrations/error-403.webp"
    illustration-alt="Restricted access illustration"
    title="Access denied"
    description="You don't have permission to view this page. Contact your administrator if you think this is a mistake."
  >
    <template #icon>
      <ShieldAlert :size="13" :stroke-width="2" />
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

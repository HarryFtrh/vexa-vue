<script setup lang="ts">
import { useRouter } from 'vue-router';
import { dialog } from '@/composables/useDialog';
import { useAbilityStore } from '@/stores';
import { VButton, VErrorPage } from '@/components/ui';

const router = useRouter();
const abilityStore = useAbilityStore();

const requestAccess = () => {
  void dialog.alert({
    title: 'Access request sent',
    description: 'A workspace administrator will review your request shortly.',
    tone: 'success'
  });
};
</script>

<template>
  <VErrorPage
    code="403"
    action-label=""
    title="You don't have access to this page"
    description="This area is limited to Admin and Finance roles. Ask a workspace admin to grant access."
  >
    <div
      class="border-border text-secondary flex flex-wrap items-center justify-between gap-2 rounded-lg border px-3.5 py-2.5 text-xs"
    >
      <span>Signed in as <strong class="text-foreground">harry@vexa.dev</strong></span>
      <span
        >Role: <strong class="text-foreground">{{ abilityStore.activeRoleName || 'Viewer' }}</strong></span
      >
    </div>

    <template #actions>
      <VButton variant="primary" size="md" @click="requestAccess">Request access</VButton>
      <VButton variant="secondary" size="md" @click="router.push('/auth/login')">Switch account</VButton>
    </template>

    <template #footer>
      <router-link to="/dashboards/analytics" class="hover:underline">Back to dashboard</router-link>
    </template>
  </VErrorPage>
</template>

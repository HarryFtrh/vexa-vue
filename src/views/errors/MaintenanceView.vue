<script setup lang="ts">
import { dialog } from '@/composables/useDialog';
import { VButton, VErrorPage } from '@/components/ui';

const reload = () => {
  window.location.reload();
};

const openStatus = () => {
  void dialog.info('System Status', 'All database shards are upgrading normally.');
};
</script>

<template>
  <VErrorPage
    code="503"
    action-label=""
    title="Scheduled maintenance"
    description="We're upgrading our database to make Vexa faster. Your data is safe."
  >
    <div class="border-border text-secondary rounded-lg border px-3.5 py-2.5 text-xs">
      Expected back online: <strong class="text-foreground">14:30 WIB</strong> (about 25 minutes)
    </div>

    <template #actions>
      <VButton variant="primary" size="md" @click="reload">Refresh</VButton>
      <VButton variant="secondary" size="md" @click="openStatus">Status page</VButton>
    </template>
  </VErrorPage>
</template>

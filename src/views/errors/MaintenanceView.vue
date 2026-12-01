<script setup lang="ts">
import { Wrench } from '@lucide/vue';
import { VErrorPage } from '@/components/ui';
</script>

<template>
  <VErrorPage
    code="503"
    badge="Scheduled Maintenance"
    tone="warning"
    illustration="/illustrations/error-503.svg"
    illustration-alt="Precision architectural calibration rings under maintenance"
    title="Scheduled Zero-Downtime Maintenance"
    description="We are applying reversible schema migrations and draining in-flight queue workers. Services will resume automatically within a few moments."
    action-label="Check Readiness (/readyz)"
  >
    <template #icon>
      <Wrench :size="13" :stroke-width="2" />
    </template>
    <div
      class="mt-5 flex items-center justify-between rounded-lg border px-3.5 py-2.5 font-mono text-[11px]"
      style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
    >
      <span>Retry-After: 30s</span>
      <span style="color: var(--warning)">DRAINING QUEUES</span>
    </div>
  </VErrorPage>
</template>

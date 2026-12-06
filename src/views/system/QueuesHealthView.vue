<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { FailedQueueJob, HealthProbeItem, QueueStatsSummary } from '@/data';
import { vexaClient } from '@/sdk/instance';
import { toast } from '@/composables/useToast';
import { dialog } from '@/composables/useDialog';
import { VBadge, VButton, VCard, VConfirmDialog, VEmptyState, VPageHeader, VStatCard } from '@/components/ui';
import { CheckCircle2, AlertTriangle, RefreshCw, RotateCcw, Trash2, Cpu, Layers } from '@lucide/vue';

const overallStatus = ref<'pass' | 'warn' | 'fail'>('pass');
const probes = ref<HealthProbeItem[]>([]);
const stats = ref<QueueStatsSummary>({
  pending: 0,
  inFlight: 0,
  completedToday: 0,
  failed: 0,
  workersActive: 0,
  drainTimeoutSecs: 30
});
const failedJobs = ref<FailedQueueJob[]>([]);
const loading = ref(false);
const confirmFlushOpen = ref(false);

const probeBadge = (status: HealthProbeItem['status']) => {
  if (status === 'pass') return 'success';
  if (status === 'warn') return 'warning';
  return 'danger';
};

const refreshAll = async () => {
  loading.value = true;
  try {
    const [healthRes, statsRes, dlqRes] = await Promise.all([
      vexaClient.system.health(),
      vexaClient.system.queueStats(),
      vexaClient.system.failedJobs()
    ]);
    overallStatus.value = healthRes.data.status;
    probes.value = healthRes.data.probes;
    stats.value = statsRes.data;
    failedJobs.value = dlqRes.data;
  } finally {
    loading.value = false;
  }
};

const handleRetry = async (idOrAll: string) => {
  if (idOrAll === 'all') {
    const ok = await dialog.confirm({
      title: 'Retry All Failed Jobs?',
      description: 'Re-queue every job in the Dead-Letter Queue back to pending workers.',
      tone: 'warning',
      confirmText: 'Retry All'
    });
    if (!ok) return;
  }
  try {
    await vexaClient.system.retryFailedJob(idOrAll);
    await refreshAll();
    toast.success(idOrAll === 'all' ? 'All DLQ jobs re-queued' : 'Job re-queued', {
      description:
        idOrAll === 'all'
          ? 'Dispatched back to background worker pool.'
          : `Job ${idOrAll} moved from failed_jobs to pending.`
    });
  } catch {
    toast.error('Failed to retry queue job');
  }
};

const handleFlush = async () => {
  confirmFlushOpen.value = false;
  try {
    await vexaClient.system.flushFailedJobs();
    await refreshAll();
    toast.success('Dead-letter queue flushed', {
      description: 'All failed job payloads cleared from worker queue.'
    });
  } catch {
    toast.error('Failed to flush dead-letter queue');
  }
};

onMounted(refreshAll);
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="System Health & Queue Monitor"
      subtitle="Live /readyz health probes & background worker pool telemetry"
      :badge="`/readyz: ${overallStatus.toUpperCase()}`"
      :live="overallStatus === 'pass'"
    >
      <template #actions>
        <VButton variant="secondary" size="sm" :loading="loading" @click="refreshAll">
          <RefreshCw v-if="!loading" :size="13" /> Refresh Probes
        </VButton>
      </template>
    </VPageHeader>

    <!-- Queue KPI Summary -->
    <div class="vexa-auto-grid gap-4">
      <VStatCard
        hero
        label="Pending / In-Flight"
        :value="`${stats.pending} / ${stats.inFlight}`"
        subtitle="Active job queues"
      >
        <template #icon><Layers :size="15" /></template>
      </VStatCard>

      <VStatCard
        label="Completed Today"
        :value="stats.completedToday.toLocaleString()"
        tone="success"
        subtitle="Processed without error"
      >
        <template #icon><CheckCircle2 :size="15" /></template>
      </VStatCard>

      <VStatCard
        label="Dead-Letter Queue (DLQ)"
        :value="stats.failed"
        tone="danger"
        subtitle="Exhausted retry backoff"
      >
        <template #icon><AlertTriangle :size="15" /></template>
      </VStatCard>

      <VStatCard
        label="Workers · Drain Timeout"
        :value="`${stats.workersActive} · ${stats.drainTimeoutSecs}s`"
        tone="info"
        subtitle="Graceful shutdown window"
      >
        <template #icon><Cpu :size="15" /></template>
      </VStatCard>
    </div>

    <!-- /readyz Component Probes -->
    <VCard
      title="Readiness Dependency Probes (GET /readyz)"
      :subtitle="`${probes.length} subsystems monitored in real time`"
    >
      <div class="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        <div
          v-for="probe in probes"
          :key="probe.name"
          class="border-border bg-subtle space-y-2 rounded-xl border p-4"
        >
          <div class="flex items-center justify-between gap-2">
            <span class="text-foreground text-xs font-semibold">{{ probe.name }}</span>
            <div class="flex items-center gap-1.5">
              <span class="font-mono-num text-muted text-[11px]">{{ probe.latencyMs }}ms</span>
              <VBadge :variant="probeBadge(probe.status)">{{ probe.status }}</VBadge>
            </div>
          </div>
          <p class="text-secondary font-mono text-[11px]">{{ probe.driver }}</p>
          <p class="text-muted text-xs">{{ probe.detail }}</p>
        </div>
      </div>
    </VCard>

    <!-- Dead-Letter Queue Table -->
    <div class="vexa-card overflow-hidden">
      <div class="border-border flex flex-wrap items-center justify-between gap-3 border-b px-5 py-4">
        <div>
          <h2 class="text-sm font-semibold tracking-tight">
            Dead-Letter Queue (<code class="font-mono">failed_jobs</code>)
          </h2>
          <p class="text-muted mt-0.5 text-xs">
            Jobs that exhausted exponential backoff retries — inspect error trace, retry individually, or
            flush.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <VButton
            variant="secondary"
            size="sm"
            :disabled="failedJobs.length === 0"
            @click="handleRetry('all')"
          >
            <RotateCcw :size="13" /> Retry All
          </VButton>
          <VButton
            variant="danger"
            size="sm"
            :disabled="failedJobs.length === 0"
            @click="confirmFlushOpen = true"
          >
            <Trash2 :size="13" /> Flush DLQ
          </VButton>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead class="border-border bg-subtle text-muted border-b text-[11px] tracking-wider uppercase">
            <tr>
              <th class="px-4 py-2.5 font-semibold">Job &amp; Queue</th>
              <th class="px-4 py-2.5 font-semibold">Attempts</th>
              <th class="px-4 py-2.5 font-semibold">Last Error &amp; Payload</th>
              <th class="px-4 py-2.5 font-semibold">Failed At</th>
              <th class="px-4 py-2.5 text-right font-semibold">Action</th>
            </tr>
          </thead>
          <tbody class="border-border divide-y">
            <tr v-for="job in failedJobs" :key="job.id">
              <td class="px-4 py-3">
                <div class="text-foreground font-mono text-xs font-semibold">
                  {{ job.jobName }}
                </div>
                <div class="mt-1 flex items-center gap-1.5">
                  <VBadge variant="neutral">{{ job.queue }}</VBadge>
                  <span class="text-muted font-mono text-[11px]">{{ job.id }}</span>
                </div>
              </td>
              <td class="font-mono-num px-4 py-3 text-xs">{{ job.attempts }}</td>
              <td class="max-w-md px-4 py-3">
                <p class="text-danger text-xs font-medium">{{ job.error }}</p>
                <code
                  class="bg-subtle text-secondary mt-1 block truncate rounded px-2 py-1 font-mono text-[11px]"
                >
                  {{ job.payload }}
                </code>
              </td>
              <td class="font-mono-num text-muted px-4 py-3 text-xs whitespace-nowrap">
                {{ job.failedAt }}
              </td>
              <td class="px-4 py-3 text-right">
                <VButton variant="secondary" size="xs" @click="handleRetry(job.id)">
                  <RotateCcw :size="12" /> Retry
                </VButton>
              </td>
            </tr>
            <tr v-if="failedJobs.length === 0">
              <td colspan="5">
                <VEmptyState
                  title="Dead-letter queue is clean"
                  description="0 failed background jobs across all worker pools."
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <VConfirmDialog
      v-model:open="confirmFlushOpen"
      title="Flush Dead-Letter Queue?"
      description="This permanently clears all failed job payloads from the failed job queue and cannot be undone."
      confirm-label="Flush DLQ"
      variant="danger"
      @confirm="handleFlush"
    />
  </div>
</template>

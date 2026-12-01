<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import type { AuditLogEntry } from '@vexa/mock-data';
import { vexaClient } from '@/lib/sdk';
import { useTenant } from '@/composables/useTenant';
import {
  VBadge,
  VButton,
  VCodeBlock,
  VEmptyState,
  VModal,
  VPageHeader,
  VSearchInput,
  VSelect
} from '@/components/ui';
import { ScrollText, Eye } from '@lucide/vue';

const { tenant } = useTenant();

const logs = ref<AuditLogEntry[]>([]);
const search = ref('');
const actionFilter = ref('All');
const loading = ref(false);
const diffOpen = ref(false);
const selectedLog = ref<AuditLogEntry | null>(null);

const actionOptions = [
  { value: 'All', label: 'All Actions' },
  { value: 'created', label: 'created' },
  { value: 'updated', label: 'updated' },
  { value: 'deleted', label: 'deleted' }
];

const actionVariant = (action: AuditLogEntry['action']) => {
  if (action === 'created') return 'success';
  if (action === 'deleted') return 'danger';
  return 'info';
};

const loadLogs = async () => {
  loading.value = true;
  try {
    const res = await vexaClient.auditLogs.list({
      search: search.value,
      action: actionFilter.value
    });
    logs.value = res.data;
  } finally {
    loading.value = false;
  }
};

const openDiff = (entry: AuditLogEntry) => {
  selectedLog.value = entry;
  diffOpen.value = true;
};

const formatJson = (obj: Record<string, unknown> | null, emptyText: string) =>
  obj ? JSON.stringify(obj, null, 2) : emptyText;

watch([search, actionFilter, () => tenant.tenantId], loadLogs);
onMounted(loadLogs);
</script>

<template>
  <div class="vexa-page-enter space-y-6">
    <VPageHeader
      title="Immutable Audit Logs"
      subtitle="Captured automatically by syathir-audit model observers with Before/After JSON snapshots"
    >
      <template #actions>
        <VBadge :variant="vexaClient.mode === 'live' ? 'success' : 'neutral'">
          SDK: {{ vexaClient.mode === 'live' ? 'Live Syathir API' : 'Mock Mode' }}
        </VBadge>
      </template>
    </VPageHeader>

    <div class="vexa-card overflow-hidden">
      <div
        class="flex flex-wrap items-center justify-between gap-3 border-b p-4"
        style="border-color: var(--border-color)"
      >
        <div class="flex flex-wrap items-center gap-2.5">
          <div class="w-64">
            <VSearchInput v-model="search" placeholder="Search actor, model, record ID..." />
          </div>
          <div class="w-40">
            <VSelect v-model="actionFilter" :options="actionOptions" />
          </div>
        </div>
        <div class="flex items-center gap-1.5 text-xs" style="color: var(--text-muted)">
          <ScrollText :size="14" />
          <span class="tabular-nums">{{ logs.length }} events recorded</span>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="w-full text-left text-sm">
          <thead
            class="border-b text-[11px] tracking-wider uppercase"
            style="border-color: var(--border-color); background: var(--bg-subtle); color: var(--text-muted)"
          >
            <tr>
              <th class="px-4 py-2.5 font-semibold">Timestamp</th>
              <th class="px-4 py-2.5 font-semibold">Actor</th>
              <th class="px-4 py-2.5 font-semibold">Action</th>
              <th class="px-4 py-2.5 font-semibold">Resource</th>
              <th class="px-4 py-2.5 font-semibold">Origin IP / Tenant</th>
              <th class="px-4 py-2.5 text-right font-semibold">Payload</th>
            </tr>
          </thead>
          <tbody class="divide-y" style="border-color: var(--border-color)">
            <tr v-for="entry in logs" :key="entry.id">
              <td
                class="font-mono-num px-4 py-3 text-xs whitespace-nowrap"
                style="color: var(--text-secondary)"
              >
                {{ entry.timestamp }}
              </td>
              <td class="px-4 py-3">
                <div class="text-xs font-medium" style="color: var(--text-primary)">{{ entry.actor }}</div>
                <div class="text-[11px]" style="color: var(--text-muted)">{{ entry.actorEmail }}</div>
              </td>
              <td class="px-4 py-3">
                <VBadge :variant="actionVariant(entry.action)">{{ entry.action }}</VBadge>
              </td>
              <td class="px-4 py-3">
                <span class="text-xs font-medium">{{ entry.model }}</span>
                <code
                  class="ml-1.5 rounded px-1.5 py-0.5 font-mono text-[11px]"
                  style="background: var(--bg-subtle); color: var(--text-secondary)"
                >
                  {{ entry.recordId }}
                </code>
              </td>
              <td class="px-4 py-3 text-xs">
                <div class="font-mono-num" style="color: var(--text-primary)">{{ entry.ipAddress }}</div>
                <div class="text-[11px]" style="color: var(--text-muted)">{{ entry.tenantName }}</div>
              </td>
              <td class="px-4 py-3 text-right">
                <VButton variant="secondary" size="xs" @click="openDiff(entry)">
                  <Eye :size="12" /> Inspect Diff
                </VButton>
              </td>
            </tr>
            <tr v-if="!loading && logs.length === 0">
              <td colspan="6">
                <VEmptyState
                  title="No audit events found"
                  description="No audit log entries match the current search or action filter."
                />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <VModal
      :open="diffOpen"
      :title="
        selectedLog ? `Audit Snapshot — ${selectedLog.model} (${selectedLog.recordId})` : 'Audit Snapshot'
      "
      :description="
        selectedLog
          ? `${selectedLog.actor} (${selectedLog.actorEmail}) · ${selectedLog.timestamp} · IP ${selectedLog.ipAddress}`
          : ''
      "
      max-width="44rem"
      @update:open="diffOpen = $event"
    >
      <div v-if="selectedLog" class="grid grid-cols-1 gap-4 md:grid-cols-2">
        <VCodeBlock
          label="Before State"
          :code="formatJson(selectedLog?.before ?? null, '// null (new record created)')"
        />
        <VCodeBlock
          label="After State"
          :code="formatJson(selectedLog?.after ?? null, '// null (record permanently deleted)')"
        />
      </div>
    </VModal>
  </div>
</template>

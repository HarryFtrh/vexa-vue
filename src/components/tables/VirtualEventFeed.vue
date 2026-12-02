<script setup lang="ts">
import { ref } from 'vue';
import { useVirtualizer } from '@tanstack/vue-virtual';
import { VBadge, VCard } from '@/components/ui';

interface VirtualEvent {
  id: number;
  code: string;
  actor: string;
  action: string;
  region: string;
  latencyMs: number;
  status: 'OK' | 'WARN';
}

const actors = ['harry@vexa.dev', 'nabila@vexa.dev', 'raka@vexa.dev', 'dina@vexa.dev', 'budi@vexa.dev'];
const actions = [
  'POST /api/invoices',
  'PATCH /api/roles',
  'GET /api/analytics',
  'POST /api/webhooks',
  'DELETE /api/tokens'
];
const regions = ['ap-southeast-1', 'ap-southeast-3', 'us-east-1', 'eu-central-1'];

const rows: VirtualEvent[] = Array.from({ length: 10000 }, (_, i) => ({
  id: i + 1,
  code: `EVT-${String(10000 - i).padStart(5, '0')}`,
  actor: actors[i % actors.length]!,
  action: actions[i % actions.length]!,
  region: regions[i % regions.length]!,
  latencyMs: 8 + ((i * 17) % 64),
  status: i % 19 === 0 ? 'WARN' : 'OK'
}));

const scrollEl = ref<HTMLElement | null>(null);

const virtualizer = useVirtualizer({
  count: rows.length,
  getScrollElement: () => scrollEl.value,
  estimateSize: () => 40,
  overscan: 8
});
</script>

<template>
  <VCard
    title="Virtualized Event Stream (10,000 Rows)"
    subtitle="Powered by @tanstack/vue-virtual — renders only visible DOM nodes at 60fps"
  >
    <div ref="scrollEl" class="border-border bg-subtle h-[300px] overflow-auto rounded-lg border">
      <div class="relative w-full" :style="{ height: `${virtualizer.getTotalSize()}px` }">
        <div
          v-for="vRow in virtualizer.getVirtualItems()"
          :key="String(vRow.key)"
          class="vexa-table-row absolute top-0 left-0 flex w-full items-center justify-between border-b px-3.5 text-xs"
          :style="{
            height: `${vRow.size}px`,
            transform: `translateY(${vRow.start}px)`,
            borderColor: 'var(--border-color)'
          }"
        >
          <div class="flex min-w-0 items-center gap-3">
            <span class="text-primary font-mono text-[11px] font-semibold">
              {{ rows[vRow.index]!.code }}
            </span>
            <span class="truncate font-mono text-[11px]">{{ rows[vRow.index]!.action }}</span>
            <span class="text-muted hidden truncate text-[11px] sm:inline">
              {{ rows[vRow.index]!.actor }}
            </span>
          </div>
          <div class="flex shrink-0 items-center gap-2.5">
            <span class="text-muted hidden font-mono text-[10px] md:inline">
              {{ rows[vRow.index]!.region }}
            </span>
            <span class="font-mono-num text-secondary text-[11px]">
              {{ rows[vRow.index]!.latencyMs }}ms
            </span>
            <VBadge :variant="rows[vRow.index]!.status === 'OK' ? 'success' : 'warning'">
              {{ rows[vRow.index]!.status }}
            </VBadge>
          </div>
        </div>
      </div>
    </div>
  </VCard>
</template>

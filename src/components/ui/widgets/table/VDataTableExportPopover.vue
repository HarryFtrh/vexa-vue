<script setup lang="ts">
import VPopover from '../../overlays/VPopover.vue';
import VCheckbox from '../../primitives/VCheckbox.vue';
import { Download, FileSpreadsheet } from '@lucide/vue';
import type { VDataColumn } from './tableTypes';

defineProps<{
  columns: VDataColumn[];
  targetRowCount: number;
  hasSelection: boolean;
  exportableCount: number;
  isColumnChecked: (key: string) => boolean;
}>();

const emit = defineEmits<{
  (e: 'toggle-column', key: string, checked: boolean): void;
  (e: 'export', format: 'csv' | 'excel'): void;
}>();
</script>

<template>
  <VPopover title="Export Data" width="15.5rem" align="right">
    <template #trigger>
      <button
        type="button"
        class="vexa-btn-press border-border/80 bg-card hover:bg-subtle text-secondary hover:text-foreground inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
      >
        <Download class="text-primary" :size="13" />
        <span>Export</span>
      </button>
    </template>
    <template #default="{ close }">
      <div class="space-y-3">
        <div class="text-muted flex items-center justify-between text-[11px]">
          <span>Columns to include</span>
          <span class="font-mono-num font-semibold">
            {{ targetRowCount }} {{ hasSelection ? 'selected' : 'rows' }}
          </span>
        </div>
        <div class="flex max-h-40 flex-col gap-2 overflow-y-auto">
          <VCheckbox
            v-for="col in columns"
            :key="`exp-${col.key}`"
            :model-value="isColumnChecked(col.key)"
            :label="col.label"
            @update:model-value="emit('toggle-column', col.key, $event)"
          />
        </div>
        <div class="border-border grid grid-cols-2 gap-1.5 border-t pt-2.5">
          <button
            type="button"
            :disabled="exportableCount === 0 || targetRowCount === 0"
            class="vexa-btn-primary inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md px-2.5 py-1.5 text-[11px] font-semibold disabled:cursor-not-allowed disabled:opacity-45"
            @click="
              emit('export', 'csv');
              close();
            "
          >
            <Download :size="12" /> CSV
          </button>
          <button
            type="button"
            :disabled="exportableCount === 0 || targetRowCount === 0"
            class="border-border bg-subtle text-foreground hover:bg-card inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2.5 py-1.5 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-45"
            @click="
              emit('export', 'excel');
              close();
            "
          >
            <FileSpreadsheet :size="12" /> Excel
          </button>
        </div>
      </div>
    </template>
  </VPopover>
</template>

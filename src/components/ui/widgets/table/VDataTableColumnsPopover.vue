<script setup lang="ts">
import VPopover from '../../overlays/VPopover.vue';
import VCheckbox from '../../primitives/VCheckbox.vue';
import { Columns3, RotateCcw } from '@lucide/vue';
import type { VDataColumn } from './tableTypes';

defineProps<{
  columns: VDataColumn[];
  visibleCount: number;
  hiddenCount: number;
  isColumnVisible: (key: string) => boolean;
}>();

const emit = defineEmits<{
  (e: 'toggle-column', key: string, visible: boolean): void;
  (e: 'reset'): void;
}>();
</script>

<template>
  <VPopover title="Visible Columns" width="14rem" align="right">
    <template #trigger>
      <button
        type="button"
        class="vexa-btn-press border-border/80 bg-card hover:bg-subtle text-secondary hover:text-foreground inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors"
      >
        <Columns3 class="text-primary" :size="13" />
        <span>Columns</span>
        <span class="font-mono-num bg-subtle text-muted rounded px-1 py-0.5 text-[10px]">
          {{ visibleCount }}/{{ columns.length }}
        </span>
      </button>
    </template>
    <div class="flex flex-col gap-2">
      <VCheckbox
        v-for="col in columns"
        :key="col.key"
        :model-value="isColumnVisible(col.key)"
        :label="col.label"
        @update:model-value="emit('toggle-column', col.key, $event)"
      />
      <div v-if="hiddenCount > 0" class="border-border border-t pt-2">
        <button
          type="button"
          class="text-primary inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium transition hover:opacity-80"
          @click="emit('reset')"
        >
          <RotateCcw :size="11" /> Show all columns
        </button>
      </div>
    </div>
  </VPopover>
</template>

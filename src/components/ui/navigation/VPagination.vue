<script setup lang="ts">
import { computed } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';

const props = withDefaults(
  defineProps<{
    page: number;
    totalPages: number;
    showing?: number;
    totalItems?: number;
    pageSize?: number;
    pageSizeOptions?: number[];
  }>(),
  {
    showing: undefined,
    totalItems: undefined,
    pageSize: undefined,
    pageSizeOptions: () => [10, 25, 50]
  }
);

const emit = defineEmits<{
  (e: 'update:page', val: number): void;
  (e: 'update:pageSize', val: number): void;
}>();

const hasRange = computed(() => props.pageSize !== undefined && props.pageSize > 0);

const rangeStart = computed(() => {
  if (!hasRange.value || !props.totalItems) return 0;
  return (props.page - 1) * (props.pageSize as number) + 1;
});

const rangeEnd = computed(() => {
  if (!hasRange.value || !props.totalItems || props.showing === undefined) return 0;
  return Math.min(props.totalItems, rangeStart.value + props.showing - 1);
});

const pageItems = computed<(number | '...')[]>(() => {
  const total = props.totalPages;
  const current = props.page;
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const items: (number | '...')[] = [1];
  if (current > 3) items.push('...');
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i += 1) items.push(i);
  if (current < total - 2) items.push('...');
  items.push(total);
  return items;
});
</script>

<template>
  <div class="text-secondary flex flex-wrap items-center justify-between gap-3 text-xs">
    <div class="flex flex-wrap items-center gap-3">
      <span v-if="showing !== undefined && totalItems !== undefined" class="tabular-nums">
        <template v-if="hasRange">
          Showing <strong class="text-foreground">{{ rangeStart }}–{{ rangeEnd }}</strong> of
          <strong class="text-foreground">{{ totalItems }}</strong> entries
        </template>
        <template v-else>
          Showing <strong class="text-foreground">{{ showing }}</strong> of
          <strong class="text-foreground">{{ totalItems }}</strong> entries
        </template>
      </span>
      <span v-else class="font-mono-num text-[11px]">Page {{ page }} / {{ totalPages }}</span>

      <select
        v-if="hasRange && pageSizeOptions.length > 0"
        aria-label="Rows per page"
        :value="pageSize"
        class="vexa-focus-ring border-border/80 bg-card text-foreground hover:border-border-strong h-8 cursor-pointer rounded-lg border px-2 text-xs font-medium transition-colors"
        @change="emit('update:pageSize', Number(($event.target as HTMLSelectElement).value))"
      >
        <option v-for="opt in pageSizeOptions" :key="opt" :value="opt">{{ opt }} / page</option>
      </select>
    </div>

    <div class="flex items-center gap-1">
      <button
        type="button"
        aria-label="Previous page"
        class="vexa-btn-press vexa-focus-ring border-border/80 bg-card hover:bg-subtle hover:border-border-strong flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-35"
        :disabled="page <= 1"
        @click="emit('update:page', page - 1)"
      >
        <ChevronLeft :size="14" />
      </button>

      <template v-for="(item, idx) in pageItems" :key="`${item}-${idx}`">
        <span
          v-if="item === '...'"
          class="text-muted inline-flex h-8 min-w-6 items-center justify-center text-xs select-none"
        >
          &hellip;
        </span>
        <button
          v-else
          type="button"
          class="vexa-btn-press vexa-focus-ring font-mono-num inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-lg px-2.5 text-xs font-semibold transition-all"
          :class="
            page === item
              ? 'bg-primary-gradient text-primary-foreground shadow-brand'
              : 'text-secondary hover:bg-subtle hover:text-foreground'
          "
          @click="emit('update:page', item)"
        >
          {{ item }}
        </button>
      </template>

      <button
        type="button"
        aria-label="Next page"
        class="vexa-btn-press vexa-focus-ring border-border/80 bg-card hover:bg-subtle hover:border-border-strong flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border transition-colors disabled:cursor-not-allowed disabled:opacity-35"
        :disabled="page >= totalPages"
        @click="emit('update:page', page + 1)"
      >
        <ChevronRight :size="14" />
      </button>
    </div>
  </div>
</template>

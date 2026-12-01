<script setup lang="ts">
import VCopyButton from '../primitives/VCopyButton.vue';

interface DescriptionItem {
  label: string;
  value: string | number;
  mono?: boolean;
  copyable?: boolean;
}

withDefaults(
  defineProps<{
    items: DescriptionItem[];
    columns?: 1 | 2 | 3;
  }>(),
  { columns: 2 }
);
</script>

<template>
  <dl
    class="grid gap-px overflow-hidden rounded-lg border"
    :class="
      columns === 1
        ? 'grid-cols-1'
        : columns === 3
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-1 sm:grid-cols-2'
    "
    style="border-color: var(--border-color); background-color: var(--border-color)"
  >
    <div
      v-for="item in items"
      :key="item.label"
      class="flex items-center justify-between gap-3 px-3.5 py-2.5"
      style="background-color: var(--bg-card)"
    >
      <div class="min-w-0">
        <dt class="text-[11px] font-medium" style="color: var(--text-muted)">{{ item.label }}</dt>
        <dd
          class="mt-0.5 truncate text-xs font-semibold"
          :class="item.mono ? 'font-mono-num' : ''"
          style="color: var(--text-primary)"
        >
          {{ item.value }}
        </dd>
      </div>
      <VCopyButton v-if="item.copyable" :value="String(item.value)" size="xs" variant="ghost" />
    </div>
  </dl>
</template>

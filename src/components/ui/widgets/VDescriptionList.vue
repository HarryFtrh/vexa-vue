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
    class="border-border grid gap-px overflow-hidden rounded-lg border"
    :class="
      columns === 1
        ? 'grid-cols-1'
        : columns === 3
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          : 'grid-cols-1 sm:grid-cols-2'
    "
    style="background-color: var(--border-color)"
  >
    <div
      v-for="item in items"
      :key="item.label"
      class="bg-card flex items-center justify-between gap-3 px-3.5 py-2.5"
    >
      <div class="min-w-0">
        <dt class="text-muted text-[11px] font-medium">{{ item.label }}</dt>
        <dd
          class="text-foreground mt-0.5 truncate text-xs font-semibold"
          :class="item.mono ? 'font-mono-num' : ''"
        >
          {{ item.value }}
        </dd>
      </div>
      <VCopyButton v-if="item.copyable" :value="String(item.value)" size="xs" variant="ghost" />
    </div>
  </dl>
</template>

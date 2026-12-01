<script setup lang="ts">
import VBadge from '../primitives/VBadge.vue';

interface TimelineEntry {
  id?: string;
  title: string;
  description?: string;
  time: string;
  tone?: 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  badge?: string;
  meta?: string;
}

defineProps<{
  items: TimelineEntry[];
}>();

const dotColor = (tone?: TimelineEntry['tone']) => {
  if (!tone || tone === 'neutral') return 'var(--border-strong)';
  return `var(--${tone})`;
};
</script>

<template>
  <ol class="relative space-y-4">
    <li v-for="(item, idx) in items" :key="item.id ?? `${item.title}-${idx}`" class="relative flex gap-3.5">
      <div class="relative flex flex-col items-center">
        <span
          class="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4"
          :style="{
            backgroundColor: dotColor(item.tone),
            '--tw-ring-color': 'var(--bg-card)'
          }"
        />
        <span
          v-if="idx < items.length - 1"
          class="mt-1 w-px flex-1"
          style="background-color: var(--border-color)"
        />
      </div>
      <div class="min-w-0 flex-1 pb-1">
        <div class="flex flex-wrap items-center justify-between gap-2">
          <div class="flex flex-wrap items-center gap-2">
            <p class="text-xs font-semibold" style="color: var(--text-primary)">{{ item.title }}</p>
            <VBadge v-if="item.badge" :variant="item.tone ?? 'neutral'">{{ item.badge }}</VBadge>
          </div>
          <span class="font-mono-num shrink-0 text-[11px]" style="color: var(--text-muted)">
            {{ item.time }}
          </span>
        </div>
        <p
          v-if="item.description"
          class="mt-0.5 text-xs leading-relaxed"
          style="color: var(--text-secondary)"
        >
          {{ item.description }}
        </p>
        <p v-if="item.meta" class="mt-1 font-mono text-[11px]" style="color: var(--text-muted)">
          {{ item.meta }}
        </p>
      </div>
    </li>
  </ol>
</template>

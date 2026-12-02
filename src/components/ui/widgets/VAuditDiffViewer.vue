<script setup lang="ts">
import { computed } from 'vue';
import { computeJsonAuditDiff } from '@/utils/auditDiff';

const props = withDefaults(
  defineProps<{
    before: Record<string, unknown>;
    after: Record<string, unknown>;
    title?: string;
  }>(),
  {
    title: 'Audit Trail Diff (Before → After)'
  }
);

const segments = computed(() => computeJsonAuditDiff(props.before, props.after));
</script>

<template>
  <div class="border-border bg-card overflow-hidden rounded-[var(--radius-md)] border">
    <div class="border-border flex items-center justify-between border-b px-3.5 py-2">
      <span class="text-foreground text-xs font-semibold">{{ title }}</span>
      <div class="flex items-center gap-3 text-[11px]">
        <span class="text-danger">− Removed</span>
        <span class="text-success">+ Added</span>
      </div>
    </div>
    <pre class="max-h-80 overflow-auto p-3 font-mono text-xs leading-relaxed"><template
        v-for="(seg, idx) in segments"
        :key="idx"
      ><span
          :class="
            seg.added
              ? 'block bg-success-soft text-success'
              : seg.removed
                ? 'block bg-danger-soft text-danger'
                : 'text-muted'
          "
        >{{ seg.value }}</span></template></pre>
  </div>
</template>
